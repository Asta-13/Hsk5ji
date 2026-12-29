#!/usr/bin/env node
/**
 * Copies the versioned native widget sources into the Bubblewrap-generated Android app.
 * Safe to run after every bubblewrap update; it is idempotent.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const source = path.join(root, 'widget');
const app = path.join(root, 'app');
const manifest = path.join(app, 'src/main/AndroidManifest.xml');
const javaSource = path.join(source, 'src/mn/hsk5ji/app/widget/HskWidgetProvider.java');
if (!fs.existsSync(manifest)) throw new Error('Bubblewrap AndroidManifest.xml not found. Run bubblewrap update first.');
if (!fs.existsSync(javaSource)) throw new Error('Native widget Java source is missing.');

const javaDir = path.join(source, 'src/mn/hsk5ji/app/widget');
const javaTargetDir = path.join(app, 'src/main/java/mn/hsk5ji/app/widget');
fs.mkdirSync(javaTargetDir, { recursive: true });
for (const name of fs.readdirSync(javaDir).filter((name) => name.endsWith('.java'))) {
  const dest = path.join(javaTargetDir, name);
  const incoming = fs.readFileSync(path.join(javaDir, name), 'utf8');
  if (fs.existsSync(dest) && fs.readFileSync(dest, 'utf8') !== incoming) throw new Error('Refusing to overwrite conflicting Android source: ' + dest);
  if (!fs.existsSync(dest)) fs.writeFileSync(dest, incoming);
}

for (const folder of ['layout', 'drawable', 'xml', 'values']) {
  const from = path.join(source, 'res', folder);
  const to = path.join(app, 'src/main/res', folder);
  if (!fs.existsSync(from)) continue;
  fs.mkdirSync(to, { recursive: true });
  for (const name of fs.readdirSync(from)) {
    const src = path.join(from, name);
    const dest = path.join(to, name);
    if (fs.existsSync(dest)) {
      const existing = fs.readFileSync(dest, 'utf8');
      const incoming = fs.readFileSync(src, 'utf8');
      if (existing !== incoming) throw new Error('Refusing to overwrite conflicting Android resource: ' + dest);
    } else fs.copyFileSync(src, dest);
  }
}

let xml = fs.readFileSync(manifest, 'utf8');
const receivers = [
  ['mn.hsk5ji.app.widget.HskWidgetProvider', 'hsk_widget_name', 'hsk_widget_info'],
  ['mn.hsk5ji.app.widget.HskSearchWidgetProvider', 'hsk_widget_search_name', 'hsk_widget_search_info'],
  ['mn.hsk5ji.app.widget.HskDrawWidgetProvider', 'hsk_widget_draw_name', 'hsk_widget_draw_info']
];
if (!xml.includes('</application>')) throw new Error('AndroidManifest.xml has no application closing tag.');
for (const [name, label, resource] of receivers) {
  if (xml.includes(name)) continue;
  const receiver = `
        <receiver android:name="${name}" android:label="@string/${label}" android:exported="true">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/${resource}" />
        </receiver>
`;
  xml = xml.replace('</application>', receiver + '    </application>');
}
if (!xml.includes('mn.hsk5ji.app.widget.HskSyncActivity')) {
  xml = xml.replace('</application>', '    <activity android:name="mn.hsk5ji.app.widget.HskSyncActivity" android:exported="false" android:theme="@android:style/Theme.NoDisplay" android:taskAffinity="" android:excludeFromRecents="true" />\n    </application>');
}
if (!xml.includes('android.permission.INTERNET')) {
  xml = xml.replace('</manifest>', '    <uses-permission android:name="android.permission.INTERNET" />\n</manifest>');
}
fs.writeFileSync(manifest, xml);
console.log('Native HSK5ji widget integrated into Bubblewrap Android project.');
