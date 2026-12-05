package app.vercel.radharadharadha.capacitor;

import android.content.Context;
import android.content.SharedPreferences;

import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.io.File;

/**
 * Fires once a day at the time chosen in Settings (and, if the phone was offline then, as soon as
 * internet is back). It queues the most recent staged snapshot as today's backup, starts the
 * upload job and schedules tomorrow's run. The app does not need to be open.
 */
public class DriveDailyWorker extends Worker {
    public DriveDailyWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        Context c = getApplicationContext();
        try {
            SharedPreferences p = DriveQueueCore.prefs(c);
            if (!p.getBoolean("enabled", false)) return Result.success();
            String uid = p.getString("uid", "");
            String today = DriveQueueCore.todayKey();
            File snap = DriveQueueCore.snapshotFile(c);
            if (!uid.isEmpty() && snap.exists() && !today.equals(p.getString("lastDailyQueuedDate", ""))) {
                String json = DriveQueueCore.readAll(snap);
                String japSig = p.getString("stagedJapSig", "");
                if (!japSig.isEmpty() && japSig.equals(p.getString("lastDailyJapSig", ""))) {
                    // nothing new since the last daily backup: no daily file today (today still counts as done)
                    p.edit().putString("lastDailyQueuedDate", today).apply();
                    json = "";
                }
                if (json.length() > 2) {
                    // label the backup with the time you chose (e.g. 9:42 pm) even if Android / no internet ran it later
                    java.util.Calendar t = java.util.Calendar.getInstance();
                    t.set(java.util.Calendar.HOUR_OF_DAY, p.getInt("hour", 0));
                    t.set(java.util.Calendar.MINUTE, p.getInt("minute", 0));
                    t.set(java.util.Calendar.SECOND, 0);
                    t.set(java.util.Calendar.MILLISECOND, 0);
                    long now = System.currentTimeMillis();
                    long backupAt = t.getTimeInMillis() <= now ? t.getTimeInMillis() : now;
                    DriveQueueCore.enqueue(c, uid, DriveQueueCore.dailyFileName(backupAt), false, "daily", json, backupAt);
                    p.edit().putString("lastDailyQueuedDate", today).putString("lastDailyJapSig", p.getString("stagedJapSig", "")).apply();
                    DriveQueueCore.startUpload(c);
                }
            }
            // tomorrow's run (the delay is computed from "today is done")
            DriveQueueCore.scheduleDaily(c);
            return Result.success();
        } catch (Throwable t) {
            return Result.retry();
        }
    }
}
