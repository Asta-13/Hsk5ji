package mn.hsk5ji.app.widget;
import mn.hsk5ji.app.R;
public class HskSearchWidgetProvider extends HskLaunchWidgetProvider {
    @Override protected int layoutId() { return R.layout.hsk_widget_search; }
    @Override protected String targetPath() { return "?widget=search"; }
    @Override protected int requestCode() { return 93001; }
}
