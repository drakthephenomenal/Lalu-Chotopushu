package app.vercel.radharadharadha.capacitor;

import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "RjWidget")
public class RjWidgetPlugin extends Plugin {
    @PluginMethod
    public void update(PluginCall call) {
        getContext().getSharedPreferences("rj_widget", Context.MODE_PRIVATE).edit()
            .putString("today", call.getString("today", "0"))
            .putString("total", call.getString("total", "0"))
            .putString("date", call.getString("date", ""))
            .apply();
        RjWidgetProvider.refresh(getContext());
        call.resolve();
    }
}
