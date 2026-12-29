package mn.hsk5ji.app.widget;

import android.app.Activity;
import android.os.Bundle;

/** Invisible hop: sends the widget's queued grades to the app, then clears the queue. */
public class HskSyncActivity extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        HskWidgetProvider.sync(this);
        finish();
    }
}
