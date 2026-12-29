package mn.hsk5ji.app.widget;

import mn.hsk5ji.app.R;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class HskWidgetProvider extends AppWidgetProvider {
    public static final String ACTION_KNOWN = "mn.hsk5ji.widget.KNOWN";
    public static final String ACTION_REVIEW = "mn.hsk5ji.widget.REVIEW";
    public static final String ACTION_REFRESH = "mn.hsk5ji.widget.REFRESH";
    public static final String ACTION_AUTO_REFRESH = "mn.hsk5ji.widget.AUTO_REFRESH";
    public static final String ACTION_PREV = "mn.hsk5ji.widget.PREV";
    public static final String ACTION_REVEAL = "mn.hsk5ji.widget.REVEAL";
    private static final int GOAL = 10;
    private static final int MAX_PENDING = 100;
    private static final String PREFS = "hsk_widget_state";
    private static final String FEED = "https://asta-13.github.io/Hsk5ji/data/widget/daily.json";
    private static final String SITE = "https://asta-13.github.io/Hsk5ji/";
    private static final ExecutorService IO = Executors.newSingleThreadExecutor();

    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        scheduleRefresh(context);
        for (int id : ids) render(context, manager, id);
        refreshFeed(context);
    }

    @Override public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int appWidgetId, android.os.Bundle newOptions) {
        render(context, manager, appWidgetId);
    }

    @Override public void onDisabled(Context context) {
        super.onDisabled(context);
        AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarm != null) {
            Intent i = new Intent(context, HskWidgetProvider.class).setAction(ACTION_AUTO_REFRESH);
            alarm.cancel(PendingIntent.getBroadcast(context, 92015, i, flags()));
        }
    }

    @Override public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null || intent.getAction() == null) return;
        String action = intent.getAction();
        SharedPreferences p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (ACTION_KNOWN.equals(action) || ACTION_REVIEW.equals(action)) {
            // The app is not opened for every word: grades wait here until the user taps sync.
            grade(p, p.getString("word", "学习"), ACTION_KNOWN.equals(action) ? 2 : 0);
            if (ACTION_KNOWN.equals(action)) {
                String today = today();
                int count = p.getString("known_day", "").equals(today) ? p.getInt("known_today", 0) : 0;
                p.edit().putString("known_day", today).putInt("known_today", count + 1).apply();
            }
            step(context, p, 1);
        } else if (ACTION_PREV.equals(action)) {
            step(context, p, -1);
        } else if (ACTION_REVEAL.equals(action)) {
            p.edit().putBoolean("hide_meaning", !p.getBoolean("hide_meaning", false)).apply();
            refreshAll(context);
        } else if (ACTION_REFRESH.equals(action) || ACTION_AUTO_REFRESH.equals(action)) {
            refreshFeed(context);
        }
    }

    private static void step(Context context, SharedPreferences p, int delta) {
        JSONArray words = storedWords(p);
        if (words != null && words.length() > 0) {
            int next = Math.floorMod(p.getInt("feed_index", 0) + delta, words.length());
            p.edit().putInt("feed_index", next).apply();
            applyWord(context, words.optJSONObject(next));
        }
        refreshAll(context);
    }

    private static void grade(SharedPreferences p, String word, int grade) {
        java.util.ArrayList<String> list = pending(p);
        for (int i = list.size() - 1; i >= 0; i--) if (list.get(i).startsWith(word + ".")) list.remove(i);
        list.add(word + "." + grade);
        while (list.size() > MAX_PENDING) list.remove(0);
        p.edit().putString("pending", android.text.TextUtils.join(",", list)).apply();
    }

    private static java.util.ArrayList<String> pending(SharedPreferences p) {
        java.util.ArrayList<String> list = new java.util.ArrayList<>();
        for (String item : p.getString("pending", "").split(",")) if (!item.isEmpty()) list.add(item);
        return list;
    }

    private static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, HskWidgetProvider.class));
        for (int id : ids) render(context, manager, id);
    }

    private static void refreshFeed(Context context) {
        IO.execute(() -> {
            HttpURLConnection connection = null;
            try {
                connection = (HttpURLConnection) new URL(FEED).openConnection();
                connection.setConnectTimeout(6500);
                connection.setReadTimeout(6500);
                connection.setRequestProperty("Accept", "application/json");
                connection.setRequestProperty("User-Agent", "HSK5ji-Android-Widget/1.0");
                int code = connection.getResponseCode();
                if (code < 200 || code >= 300) throw new IllegalStateException("HTTP " + code);
                StringBuilder body = new StringBuilder();
                try (InputStream in = connection.getInputStream();
                     BufferedReader reader = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
                    char[] buf = new char[4096];
                    int read, total = 0;
                    while ((read = reader.read(buf)) != -1) {
                        total += read;
                        if (total > 512 * 1024) throw new IllegalStateException("Feed too large");
                        body.append(buf, 0, read);
                    }
                }
                JSONObject root = new JSONObject(body.toString());
                JSONArray words = root.optJSONArray("words");
                if (words == null || words.length() == 0) throw new IllegalStateException("Empty vocabulary feed");
                String day = today();
                SharedPreferences p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
                int index = p.getString("feed_day", "").equals(day)
                        ? Math.floorMod(p.getInt("feed_index", 0), words.length())
                        : Math.floorMod(day.hashCode(), words.length());
                p.edit().putString("words_json", words.toString()).putInt("feed_index", index)
                        .putString("feed_day", day)
                        .putString("updated", root.optString("updatedAt", day))
                        .putBoolean("feed_ok", true).apply();
                applyWord(context, words.optJSONObject(index));
            } catch (Exception ignored) {
                context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
                        .putBoolean("feed_ok", false).apply();
            } finally {
                if (connection != null) connection.disconnect();
            }
            refreshAll(context);
        });
    }

    private static JSONArray storedWords(SharedPreferences p) {
        try { return new JSONArray(p.getString("words_json", "[]")); }
        catch (Exception ignored) { return null; }
    }

    private static void applyWord(Context context, JSONObject word) {
        if (word == null) return;
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
                .putString("word", word.optString("word", "学习"))
                .putString("pinyin", word.optString("pinyin", "xué xí"))
                .putString("mn", word.optString("mn", "суралцах"))
                .putString("example", word.optString("example", ""))
                .putString("example_mn", word.optString("exampleMn", ""))
                .putInt("level", word.optInt("level", 5)).apply();
    }

    private static void render(Context context, AppWidgetManager manager, int id) {
        SharedPreferences p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        android.os.Bundle options = manager.getAppWidgetOptions(id);
        int width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 110);
        int height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110);
        // Layout choice follows both dimensions so a resized 4x1 widget never receives
        // the tall 4x2 layout and a narrow/tall widget remains readable.
        boolean shortWide = width >= 180 && height < 110;
        boolean wide = width >= 180 && height >= 110;
        int layout = shortWide ? R.layout.hsk_widget_horizontal
                : wide ? R.layout.hsk_widget_wide : R.layout.hsk_widget_small;
        RemoteViews views = new RemoteViews(context.getPackageName(), layout);
        views.setTextViewText(R.id.widget_word, p.getString("word", "学习"));
        boolean hidden = p.getBoolean("hide_meaning", false);
        views.setTextViewText(R.id.widget_pinyin, hidden ? "• • •" : p.getString("pinyin", "xué xí"));
        views.setTextViewText(R.id.widget_meaning, hidden ? "Ханз дээр дарж утгыг харах" : p.getString("mn", "суралцах"));
        views.setTextViewText(R.id.widget_level, "HSK " + p.getInt("level", 5) + (p.getBoolean("feed_ok", true) ? "" : " · offline"));
        String day = today();
        int known = p.getString("known_day", "").equals(day) ? p.getInt("known_today", 0) : 0;
        StringBuilder dots = new StringBuilder();
        for (int i = 0; i < GOAL; i++) dots.append(i < known ? '●' : '○');
        views.setTextViewText(R.id.widget_progress, wide ? "Өнөөдөр " + known + "/" + GOAL
                : known + "/" + GOAL + "  " + dots);
        int waiting = pending(p).size();
        views.setTextViewText(R.id.widget_sync, waiting > 0 ? "⇪ " + waiting + " үг хадгалах" : "Апп нээх");
        if (wide) {
            views.setTextViewText(R.id.widget_example, p.getString("example", "Өдөр бүр бага багаар давтаарай."));
            views.setViewVisibility(R.id.widget_example_mn, hidden ? android.view.View.INVISIBLE : android.view.View.VISIBLE);
            views.setTextViewText(R.id.widget_example_mn, p.getString("example_mn", "Тогтмол давтах нь үр дүнтэй."));
        }
        views.setOnClickPendingIntent(R.id.widget_root, activityPending(context, "index.html#today", 1));
        views.setOnClickPendingIntent(R.id.widget_known,
                broadcastPending(context, ACTION_KNOWN, id, 2));
        views.setOnClickPendingIntent(R.id.widget_review,
                broadcastPending(context, ACTION_REVIEW, id, 3));
        views.setOnClickPendingIntent(R.id.widget_word, broadcastPending(context, ACTION_REVEAL, id, 5));
        views.setOnClickPendingIntent(R.id.widget_prev, broadcastPending(context, ACTION_PREV, id, 6));
        views.setOnClickPendingIntent(R.id.widget_sync, PendingIntent.getActivity(context, 7,
                new Intent(context, HskSyncActivity.class)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK), flags()));
        views.setViewVisibility(R.id.widget_nav, height >= 180 ? android.view.View.VISIBLE : android.view.View.GONE);
        if (wide) {
            views.setOnClickPendingIntent(R.id.widget_nav_cards, activityPending(context, "index.html#cards", 2));
            views.setOnClickPendingIntent(R.id.widget_nav_search, activityPending(context, "index.html?widget=search", 3));
            views.setOnClickPendingIntent(R.id.widget_nav_korean, activityPending(context, "korean.html", 4));
            views.setOnClickPendingIntent(R.id.widget_nav_games, activityPending(context, "games.html", 5));
        }
        views.setOnClickPendingIntent(R.id.widget_refresh, broadcastPending(context, ACTION_REFRESH, id, 4));
        manager.updateAppWidget(id, views);
    }

    private static String syncPath(SharedPreferences p) {
        java.util.ArrayList<String> list = pending(p);
        if (list.isEmpty()) return "index.html#today";
        return "index.html?widget=grade&q=" + Uri.encode(android.text.TextUtils.join(",", list)) + "#cards";
    }

    private static PendingIntent activityPending(Context c, String path, int request) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(SITE + path));
        // Let Android resolve the verified app link to the installed TWA; forcing the
        // package can make navigation silently fail when the generated launcher filter
        // does not match a fragment/deep-link path.
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(c, request, i, flags());
    }

    private static PendingIntent broadcastPending(Context c, String action, int id, int request) {
        Intent i = new Intent(c, HskWidgetProvider.class);
        i.setAction(action);
        i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        return PendingIntent.getBroadcast(c, id * 10 + request, i, flags());
    }

    private static int flags() {
        return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
    }

    static void sync(Context c) {
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(SITE + syncPath(p)));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
            p.edit().remove("pending").apply();
            refreshAll(c);
        } catch (Exception ignored) { } // nothing opened: keep the grades for the next try
    }

    private static void scheduleRefresh(Context c) {
        AlarmManager alarm = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (alarm == null) return;
        Intent i = new Intent(c, HskWidgetProvider.class).setAction(ACTION_AUTO_REFRESH);
        PendingIntent pi = PendingIntent.getBroadcast(c, 92015, i, flags());
        long interval = AlarmManager.INTERVAL_HALF_DAY;
        long first = System.currentTimeMillis() + 60L * 60L * 1000L;
        alarm.setInexactRepeating(AlarmManager.RTC, first, interval, pi);
    }

    private static String today() {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        f.setTimeZone(TimeZone.getDefault());
        return f.format(new Date());
    }
}
