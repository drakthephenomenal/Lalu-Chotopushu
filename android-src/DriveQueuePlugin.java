package app.vercel.radharadharadha.capacitor;

import android.content.SharedPreferences;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** JS bridge for the offline-safe Drive backup queue (see DriveQueueCore). */
@CapacitorPlugin(name = "DriveQueue")
public class DriveQueuePlugin extends Plugin {

    private SharedPreferences prefs() { return DriveQueueCore.prefs(getContext()); }

    /** { uid, refreshToken } — the signed-in account the background upload runs as. */
    @PluginMethod
    public void setAuth(PluginCall call) {
        String uid = call.getString("uid", "");
        String rt = call.getString("refreshToken", "");
        if (uid.isEmpty() || rt.isEmpty()) { call.reject("uid and refreshToken required"); return; }
        prefs().edit().putString("uid", uid).putString("refreshToken", rt).apply();
        call.resolve();
    }

    /** Sign-out: forget the account and delete anything still waiting. */
    @PluginMethod
    public void clearAuth(PluginCall call) {
        prefs().edit().remove("uid").remove("refreshToken").apply();
        DriveQueueCore.clearQueue(getContext());
        call.resolve();
    }

    /** { hour, minute } — turns automatic backup ON and (re)schedules the daily job. */
    @PluginMethod
    public void schedule(PluginCall call) {
        int hour = call.getInt("hour", 0);   // default 12:00 AM
        int minute = call.getInt("minute", 0);
        SharedPreferences.Editor ed = prefs().edit().putBoolean("enabled", true).putInt("hour", hour).putInt("minute", minute);
        // "Save" of a new daily time: today's daily backup counts as not done yet, so it runs again at the new time
        if (Boolean.TRUE.equals(call.getBoolean("resetDaily", false))) ed.remove("lastDailyQueuedDate");
        // New time has ALREADY passed today (e.g. now 12:34 PM, set 8:00 AM): no daily backup today, first one is tomorrow
        if (Boolean.TRUE.equals(call.getBoolean("skipToday", false))) ed.putString("lastDailyQueuedDate", DriveQueueCore.todayKey());
        ed.apply();
        DriveQueueCore.scheduleDaily(getContext());
        if (DriveQueueCore.pendingCount(getContext()) > 0) DriveQueueCore.startUpload(getContext());
        call.resolve();
    }

    /** Turns automatic backup OFF: cancels the jobs and deletes the waiting queue. */
    @PluginMethod
    public void cancel(PluginCall call) {
        prefs().edit().putBoolean("enabled", false).apply();
        DriveQueueCore.cancelAll(getContext());
        call.resolve();
    }

    /** { json } — keeps the latest full snapshot; the daily job uploads this even when the app is closed. */
    @PluginMethod
    public void stageSnapshot(PluginCall call) {
        try {
            String json = call.getString("json", "");
            if (json.length() < 3) { call.reject("empty"); return; }
            DriveQueueCore.writeAtomic(DriveQueueCore.snapshotFile(getContext()), json);
            prefs().edit().putString("stagedJapSig", call.getString("japSig", "")).apply();   // jap signature of this snapshot
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    /** { filename, json, overwrite? } — saves one backup file to the queue and starts the upload job. */
    @PluginMethod
    public void enqueue(PluginCall call) {
        try {
            SharedPreferences p = prefs();
            String uid = p.getString("uid", "");
            if (uid.isEmpty()) { call.reject("no auth"); return; }
            String json = call.getString("json", "");
            String filename = call.getString("filename", "");
            if (json.length() < 3 || filename.isEmpty()) { call.reject("filename and json required"); return; }
            boolean overwrite = Boolean.TRUE.equals(call.getBoolean("overwrite", false));
            DriveQueueCore.enqueue(getContext(), uid, filename, overwrite, "session", json);
            DriveQueueCore.startUpload(getContext());
            JSObject r = new JSObject();
            r.put("pending", DriveQueueCore.pendingCount(getContext()));
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    /** { sig } — jap signature of the newest daily backup made by ANY device of this account (shared through the cloud). */
    @PluginMethod
    public void setLastDailySig(PluginCall call) {
        String sig = call.getString("sig", "");
        if (!sig.isEmpty()) prefs().edit().putString("lastDailyJapSig", sig).apply();
        call.resolve();
    }

    /** Run the upload job now (it still waits for internet by itself). */
    @PluginMethod
    public void kick(PluginCall call) {
        if (DriveQueueCore.pendingCount(getContext()) > 0) DriveQueueCore.startUpload(getContext());
        call.resolve();
    }

    @PluginMethod
    public void status(PluginCall call) {
        SharedPreferences p = prefs();
        JSObject r = new JSObject();
        r.put("pending", DriveQueueCore.pendingCount(getContext()));
        r.put("lastDailyAt", p.getLong("lastDailyAt", 0));
        r.put("lastSessionAt", p.getLong("lastSessionAt", 0));
        r.put("lastUploadAt", p.getLong("lastUploadAt", 0));
        r.put("lastError", p.getString("lastError", ""));
        r.put("lastDailyJapSig", p.getString("lastDailyJapSig", ""));
        r.put("lastErrorAt", p.getLong("lastErrorAt", 0));
        call.resolve(r);
    }
}
