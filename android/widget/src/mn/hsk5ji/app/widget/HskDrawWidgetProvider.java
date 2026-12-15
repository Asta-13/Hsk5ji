package mn.hsk5ji.app.widget;
import mn.hsk5ji.app.R;
public class HskDrawWidgetProvider extends HskLaunchWidgetProvider {
    @Override protected int layoutId() { return R.layout.hsk_widget_draw; }
    @Override protected String targetPath() { return "?widget=draw"; }
    @Override protected int requestCode() { return 93002; }
}
