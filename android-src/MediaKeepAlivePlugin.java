package app.vercel.radharadharadha.capacitor;

import android.content.Intent;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** JS: MediaKeepAlive.start({title}), update({title}), stop(), and mediaAction listener. */
@CapacitorPlugin(name = "MediaKeepAlive")
public class MediaKeepAlivePlugin extends Plugin {
    private static volatile MediaKeepAlivePlugin instance;

    @Override public void load() {
        super.load();
        instance = this;
    }

    static void dispatchMediaAction(String action) {
        MediaKeepAlivePlugin p = instance;
        if (p == null) return;
        String name = "play";
        if (MediaKeepAliveService.ACTION_PAUSE.equals(action)) name = "pause";
        else if (MediaKeepAliveService.ACTION_NEXT.equals(action)) name = "nexttrack";
        else if (MediaKeepAliveService.ACTION_PREVIOUS.equals(action)) name = "previoustrack";
        final String actionName = name;
        p.getActivity().runOnUiThread(() -> {
            if (instance == p) {
                JSObject data = new JSObject();
                data.put("action", actionName);
                p.notifyListeners("mediaAction", data);
            }
        });
    }

    @PluginMethod
    public void start(PluginCall call) {
        try {
            Intent i = new Intent(getContext(), MediaKeepAliveService.class);
            i.putExtra("title", call.getString("title", "RadhaNaam SudhaRasam"));
            if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i);
            else getContext().startService(i);
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void update(PluginCall call) {
        try {
            Intent i = new Intent(getContext(), MediaKeepAliveService.class);
            i.putExtra("title", call.getString("title", "RadhaNaam SudhaRasam"));
            if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i);
            else getContext().startService(i);
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        try {
            getContext().stopService(new Intent(getContext(), MediaKeepAliveService.class));
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }
}
