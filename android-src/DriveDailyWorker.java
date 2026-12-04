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
                if (json.length() > 2) {
                    DriveQueueCore.enqueue(c, uid, DriveQueueCore.dailyFileName(), false, "daily", json);
                    p.edit().putString("lastDailyQueuedDate", today).apply();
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
