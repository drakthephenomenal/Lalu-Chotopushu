package app.vercel.radharadharadha.capacitor;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Reliable vibration for the jap counter (taps + mala completion).
 *
 * Why this exists: the stock Capacitor Haptics.vibrate() starts the vibration with no "usage".
 * On newer Android (13+) and on Xiaomi / Redmi / Samsung skins, such vibrations are often dropped
 * (touch-feedback / silent-mode settings), so the phone never buzzes. Here every vibration is
 * tagged USAGE_ALARM, which those phones allow, and a real on/off pattern is played.
 *
 * JS:  Capacitor.Plugins.LcVibrate.vibrate({ pattern: [200, 80, 200, 80, 300], amplitudes: [255, 0, 255, 0, 255] })
 *      pattern    = same meaning as navigator.vibrate: on, off, on, off, ...
 *      amplitudes = optional strength 0-255 per pattern entry (0 for the "off" entries). Used only
 *                   when the phone's motor supports strength control; otherwise it is ignored.
 */
@CapacitorPlugin(name = "LcVibrate")
public class LcVibratePlugin extends Plugin {

    private static final long MAX_TOTAL_MS = 5000;

    private Vibrator vibrator() {
        Context ctx = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager vm = (VibratorManager) ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return vm != null ? vm.getDefaultVibrator() : null;
        }
        return (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
    }

    @SuppressWarnings("deprecation")
    @PluginMethod
    public void vibrate(PluginCall call) {
        Vibrator v = vibrator();
        if (v == null || !v.hasVibrator()) {
            call.reject("No vibrator available");
            return;
        }

        // Build Android-style timings: [initial delay, on, off, on, ...]
        JSArray arr = call.getArray("pattern");
        int n = arr == null ? 0 : arr.length();
        long[] timings;
        if (n == 0) {
            int duration = call.getInt("duration", 50);
            timings = new long[] {0, Math.max(1, duration)};
        } else {
            timings = new long[n + 1];
            timings[0] = 0;
            for (int i = 0; i < n; i++) {
                timings[i + 1] = Math.max(0, arr.optLong(i, 0));
            }
        }
        long total = 0;
        for (long t : timings) total += t;
        if (total > MAX_TOTAL_MS) {
            call.reject("Pattern too long");
            return;
        }

        try {
            AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
            JSArray amps = call.getArray("amplitudes");
            boolean useAmp = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && n > 0 && amps != null && amps.length() == n && v.hasAmplitudeControl();
            if (useAmp) {
                int[] a = new int[n + 1];
                a[0] = 0;
                for (int i = 0; i < n; i++) {
                    a[i + 1] = Math.max(0, Math.min(255, amps.optInt(i, 0)));
                }
                try {
                    v.vibrate(VibrationEffect.createWaveform(timings, a, -1), attrs);
                } catch (Exception ampErr) {
                    // strength control failed on this phone -> plain on/off pattern
                    v.vibrate(VibrationEffect.createWaveform(timings, -1), attrs);
                }
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                v.vibrate(VibrationEffect.createWaveform(timings, -1), attrs);
            } else {
                v.vibrate(timings, -1, attrs);
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("Vibration failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        Vibrator v = vibrator();
        if (v != null) v.cancel();
        call.resolve();
    }
}
