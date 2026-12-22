package app.vercel.radharadharadha.capacitor;

import android.content.Intent;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** JS: Capacitor.Plugins.MediaKeepAlive.start({title,...}) / .stop(); emits "mediaAction". */
@CapacitorPlugin(name = "MediaKeepAlive")
public class MediaKeepAlivePlugin extends Plugin {
    private static MediaKeepAlivePlugin instance;

    @Override public void load() { instance = this; }
    @Override protected void handleOnDestroy() { if (instance == this) instance = null; }

    @PluginMethod
    public void catalog(PluginCall call) {
        RjPlayerWidget.saveCatalog(getContext(), call.getString("json", "[]"));
        call.resolve();
    }

    static void emit(String action, long positionMs) {
        if (instance == null) return;
        JSObject d = new JSObject();
        d.put("action", action);
        d.put("position", positionMs / 1000.0);
        instance.notifyListeners("mediaAction", d);
    }

    @PluginMethod
    public void start(PluginCall call) {
        try {
            if (MediaKeepAliveService.nat) {
                if (!Boolean.TRUE.equals(call.getBoolean("playing", true))) { call.resolve(); return; }
                getActivity().runOnUiThread(MediaKeepAliveService::leaveNative);
                MediaKeepAliveService.nat = false;
            }
            MediaKeepAliveService.fromApp = true;
            MediaKeepAliveService.appFile = call.getString("file", "");
            MediaKeepAliveService.sentAt = android.os.SystemClock.elapsedRealtime();
            MediaKeepAliveService.title = call.getString("title", "RadhaNaam SudhaRasam");
            MediaKeepAliveService.subtitle = call.getString("subtitle", "RadhaNaam SudhaRasam");
            MediaKeepAliveService.playing = Boolean.TRUE.equals(call.getBoolean("playing", true));
            MediaKeepAliveService.canSkip = Boolean.TRUE.equals(call.getBoolean("canSkip", false));
            MediaKeepAliveService.canSeek = Boolean.TRUE.equals(call.getBoolean("canSeek", false));
            MediaKeepAliveService.position = (long) (call.getDouble("position", 0.0) * 1000);
            MediaKeepAliveService.duration = (long) (call.getDouble("duration", 0.0) * 1000);
            getActivity().runOnUiThread(() -> {
                try {
                    if (!MediaKeepAliveService.refresh()) {
                        Intent i = new Intent(getContext(), MediaKeepAliveService.class);
                        if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i);
                        else getContext().startService(i);
                    }
                    call.resolve();
                } catch (Exception e) {
                    call.reject(String.valueOf(e.getMessage()));
                }
            });
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }
    @PluginMethod
    public void stop(PluginCall call) {
        try {
            if (!MediaKeepAliveService.nat) getContext().stopService(new Intent(getContext(), MediaKeepAliveService.class));
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }
}
