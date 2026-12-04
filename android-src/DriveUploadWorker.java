package app.vercel.radharadharadha.capacitor;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

/** Uploads the queued Drive backups. Runs only while the phone has internet; retried with back-off. */
public class DriveUploadWorker extends Worker {
    public DriveUploadWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        try {
            boolean done = DriveQueueCore.uploadAll(getApplicationContext());
            return done ? Result.success() : Result.retry();
        } catch (Throwable t) {
            return Result.retry();
        }
    }
}
