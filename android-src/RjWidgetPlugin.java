package app.vercel.radharadharadha.capacitor;

import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "RjWidget")
public class RjWidgetPlugin extends Plugin {
    @PluginMethod
    public void take(PluginCall call) {
        com.getcapacitor.JSObject r = new com.getcapacitor.JSObject();
        r.put("pending", RjWidgetProvider.prefs(getContext()).getString("pending", "{}"));
        call.resolve(r);
    }

    @PluginMethod
    public void update(PluginCall call) {
        RjWidgetProvider.store(getContext(), call.getString("data", "{}"), call.getString("ack", "{}"));
        RjWidgetProvider.refresh(getContext());
        call.resolve();
    }
}
