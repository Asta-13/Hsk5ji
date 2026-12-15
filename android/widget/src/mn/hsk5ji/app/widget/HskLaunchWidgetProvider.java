package mn.hsk5ji.app.widget;

import mn.hsk5ji.app.R;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.widget.RemoteViews;

public abstract class HskLaunchWidgetProvider extends AppWidgetProvider {
    private static final String SITE = "https://asta-13.github.io/Hsk5ji/";
    protected abstract int layoutId();
    protected abstract String targetPath();
    protected abstract int requestCode();

    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            RemoteViews views = new RemoteViews(context.getPackageName(), layoutId());
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(SITE + targetPath()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent pending = PendingIntent.getActivity(context, requestCode() + id, intent, flags);
            views.setOnClickPendingIntent(R.id.widget_root, pending);
            manager.updateAppWidget(id, views);
        }
    }
}
