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

const javaTarget = path.join(app, 'src/main/java/mn/hsk5ji/app/widget/HskWidgetProvider.java');
fs.mkdirSync(path.dirname(javaTarget), { recursive: true });
fs.copyFileSync(javaSource, javaTarget);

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
const receiverName = 'mn.hsk5ji.app.widget.HskWidgetProvider';
if (!xml.includes(receiverName)) {
  const receiver = `
        <receiver
            android:name="${receiverName}"
            android:label="@string/hsk_widget_name"
            android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/hsk_widget_info" />
        </receiver>
`;
  if (!xml.includes('</application>')) throw new Error('AndroidManifest.xml has no application closing tag.');
  xml = xml.replace('</application>', receiver + '    </application>');
}
if (!xml.includes('android.permission.INTERNET')) {
  xml = xml.replace('</manifest>', '    <uses-permission android:name="android.permission.INTERNET" />\\n</manifest>');
}
fs.writeFileSync(manifest, xml);
console.log('Native HSK5ji widget integrated into Bubblewrap Android project.');
