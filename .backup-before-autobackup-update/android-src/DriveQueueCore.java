package app.vercel.radharadharadha.capacitor;

import android.content.Context;
import android.content.SharedPreferences;

import androidx.work.BackoffPolicy;
import androidx.work.Constraints;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkManager;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Calendar;
import java.util.Locale;
import java.util.concurrent.TimeUnit;

/**
 * Offline-safe Google Drive backup queue (WhatsApp-style "send when a connection appears").
 *
 *  - The web app hands over finished snapshots (one per session) with enqueue(); each is saved
 *    as a file inside the app's private storage the moment it is received, so nothing is lost
 *    if the phone is offline, the app is closed, or the phone restarts.
 *  - A WorkManager job with the CONNECTED network constraint uploads the queue, oldest first,
 *    as soon as internet is available — even if the app is closed. Android persists that job
 *    across app kills and reboots.
 *  - A second job fires once a day at the chosen time (also CONNECTED) and queues the most
 *    recent staged snapshot as that day's backup.
 *  - Uploads go through the same Cloud Function as the manual button (driveBackupUpload),
 *    authenticated with the user's Firebase refresh token handed over by the app.
 */
final class DriveQueueCore {
    private DriveQueueCore() {}

    static final String PREFS = "rjap_drive_queue";
    static final String UNIQUE_UPLOAD = "rjap-drive-upload";
    static final String UNIQUE_DAILY = "rjap-drive-daily";

    private static final String FIREBASE_API_KEY = "AIzaSyCvvXEdsJjXpTbITE2HuyYFnPZfZIkxVWA";
    private static final String PROJECT_ID = "guru-kripahi-kevalam-108";
    private static final String REGION = "us-central1";

    static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static File queueDir(Context c) {
        File d = new File(c.getApplicationContext().getFilesDir(), "drivequeue");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    static File snapshotFile(Context c) {
        return new File(c.getApplicationContext().getFilesDir(), "drive_snapshot.json");
    }

    // ───────────── small file helpers ─────────────
    static void writeAtomic(File target, String text) throws Exception {
        File tmp = new File(target.getParentFile(), target.getName() + ".tmp");
        try (FileOutputStream o = new FileOutputStream(tmp)) {
            o.write(text.getBytes(StandardCharsets.UTF_8));
            o.getFD().sync();
        }
        if (!tmp.renameTo(target)) {
            // renameTo can fail when the target exists on some devices
            target.delete();
            if (!tmp.renameTo(target)) throw new Exception("could not save " + target.getName());
        }
    }

    static String readAll(File f) throws Exception {
        byte[] buf = new byte[(int) f.length()];
        try (java.io.FileInputStream in = new java.io.FileInputStream(f)) {
            int off = 0;
            while (off < buf.length) {
                int n = in.read(buf, off, buf.length - off);
                if (n < 0) break;
                off += n;
            }
        }
        return new String(buf, StandardCharsets.UTF_8);
    }

    // Queue items are <millis>_<n>.json (the backup) + <millis>_<n>.meta (name, overwrite flag, uid, kind).
    static File[] queued(Context c) {
        File[] files = queueDir(c).listFiles((dir, name) -> name.endsWith(".meta"));
        if (files == null) return new File[0];
        Arrays.sort(files, (a, b) -> a.getName().compareTo(b.getName()));
        return files;
    }

    static int pendingCount(Context c) { return queued(c).length; }

    private static long seq = 0;

    static void enqueue(Context c, String uid, String filename, boolean overwrite, String kind, String json) throws Exception {
        enqueue(c, uid, filename, overwrite, kind, json, System.currentTimeMillis());
    }

    /** backupAt = when the backup belongs to (e.g. the daily time you chose) — NOT when it gets uploaded. */
    static synchronized void enqueue(Context c, String uid, String filename, boolean overwrite, String kind, String json, long backupAt) throws Exception {
        String base = String.format(Locale.US, "%013d_%04d", System.currentTimeMillis(), (seq++) % 10000);
        File dir = queueDir(c);
        writeAtomic(new File(dir, base + ".json"), json);
        JSONObject meta = new JSONObject();
        meta.put("filename", filename);
        meta.put("overwrite", overwrite);
        meta.put("uid", uid);
        meta.put("kind", kind);
        meta.put("backupAt", backupAt);
        // the .meta file is written LAST: an item only exists once both files are on disk
        writeAtomic(new File(dir, base + ".meta"), meta.toString());
        // safety cap: if uploads keep failing for a very long time, drop the OLDEST ones
        File[] q = queued(c);
        for (int i = 0; i < q.length - 60; i++) {
            String b = q[i].getName().substring(0, q[i].getName().length() - 5);
            q[i].delete();
            new File(dir, b + ".json").delete();
        }
    }

    static void clearQueue(Context c) {
        File[] all = queueDir(c).listFiles();
        if (all != null) for (File f : all) f.delete();
    }

    // ───────────── WorkManager ─────────────
    static Constraints connected() {
        return new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
    }

    /** Upload whatever is waiting — runs as soon as there is internet (immediately if already online). */
    static void startUpload(Context c) {
        OneTimeWorkRequest req = new OneTimeWorkRequest.Builder(DriveUploadWorker.class)
                .setConstraints(connected())
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
                .build();
        WorkManager.getInstance(c.getApplicationContext())
                .enqueueUniqueWork(UNIQUE_UPLOAD, ExistingWorkPolicy.APPEND_OR_REPLACE, req);   // never cancel an upload that is in progress
    }

    static String todayKey() {
        Calendar n = Calendar.getInstance();
        return String.format(Locale.US, "%04d-%02d-%02d", n.get(Calendar.YEAR), n.get(Calendar.MONTH) + 1, n.get(Calendar.DAY_OF_MONTH));
    }

    static String dailyFileName() { return dailyFileName(System.currentTimeMillis()); }

    static String dailyFileName(long whenMillis) {
        Calendar n = Calendar.getInstance();
        n.setTimeInMillis(whenMillis);
        String[] mon = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
        int h24 = n.get(Calendar.HOUR_OF_DAY);
        int h12 = h24 % 12 == 0 ? 12 : h24 % 12;
        // e.g. Jap_4Dec2026,6.42pm_D.json  (D = daily; session backups use _S)
        return String.format(Locale.US, "Jap_%d%s%d,%d.%02d%s_D.json",
                n.get(Calendar.DAY_OF_MONTH), mon[n.get(Calendar.MONTH)], n.get(Calendar.YEAR),
                h12, n.get(Calendar.MINUTE), h24 >= 12 ? "pm" : "am");
    }

    /**
     * (Re)schedule the daily job. If today's time has already passed and today's backup is still
     * not queued, it runs right away (as soon as there is internet); otherwise at the next chosen time.
     */
    static void scheduleDaily(Context c) {
        SharedPreferences p = prefs(c);
        if (!p.getBoolean("enabled", false)) return;
        int hour = p.getInt("hour", 21), minute = p.getInt("minute", 0);
        Calendar now = Calendar.getInstance();
        Calendar target = Calendar.getInstance();
        target.set(Calendar.HOUR_OF_DAY, hour);
        target.set(Calendar.MINUTE, minute);
        target.set(Calendar.SECOND, 0);
        target.set(Calendar.MILLISECOND, 0);
        long delay;
        boolean doneToday = todayKey().equals(p.getString("lastDailyQueuedDate", ""));
        if (!target.after(now)) {
            if (!doneToday) delay = 0;                       // time passed, not done yet → as soon as online
            else { target.add(Calendar.DAY_OF_MONTH, 1); delay = target.getTimeInMillis() - now.getTimeInMillis(); }
        } else {
            delay = target.getTimeInMillis() - now.getTimeInMillis();
        }
        OneTimeWorkRequest req = new OneTimeWorkRequest.Builder(DriveDailyWorker.class)
                .setInitialDelay(Math.max(0, delay), TimeUnit.MILLISECONDS)
                .setConstraints(connected())
                .build();
        WorkManager.getInstance(c.getApplicationContext())
                .enqueueUniqueWork(UNIQUE_DAILY, ExistingWorkPolicy.REPLACE, req);
    }

    static void cancelAll(Context c) {
        WorkManager wm = WorkManager.getInstance(c.getApplicationContext());
        wm.cancelUniqueWork(UNIQUE_UPLOAD);
        wm.cancelUniqueWork(UNIQUE_DAILY);
        clearQueue(c);
    }

    // ───────────── network ─────────────
    /** Thrown for problems worth retrying later (no/poor connection, server busy). */
    static final class RetryLater extends Exception {
        RetryLater(String m) { super(m); }
    }

    private static String post(String urlStr, String contentType, String body, String bearer) throws Exception {
        HttpURLConnection con = null;
        try {
            con = (HttpURLConnection) new URL(urlStr).openConnection();
            con.setConnectTimeout(20000);
            con.setReadTimeout(60000);
            con.setRequestMethod("POST");
            con.setDoOutput(true);
            con.setRequestProperty("Content-Type", contentType);
            if (bearer != null) con.setRequestProperty("Authorization", "Bearer " + bearer);
            byte[] data = body.getBytes(StandardCharsets.UTF_8);
            con.setFixedLengthStreamingMode(data.length);
            try (OutputStream o = con.getOutputStream()) { o.write(data); }
            int code = con.getResponseCode();
            InputStream in = code >= 400 ? con.getErrorStream() : con.getInputStream();
            String text = "";
            if (in != null) {
                ByteArrayOutputStream bo = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                text = bo.toString("UTF-8");
            }
            if (code >= 500 || code == 429 || code == 408) throw new RetryLater("HTTP " + code);
            if (code >= 400) throw new Exception(describeHttpError(urlStr, code, text));
            return text;
        } catch (java.io.IOException io) {
            throw new RetryLater(String.valueOf(io.getMessage()));
        } finally {
            if (con != null) con.disconnect();
        }
    }

    /** Compact, diagnosis-friendly error: which call failed + Google's status/reason/message. */
    private static String describeHttpError(String urlStr, int code, String text) {
        String where = urlStr.contains("securetoken") ? "securetoken"
                : urlStr.contains("driveBackupUpload") ? "driveBackupUpload" : "other";
        StringBuilder sb = new StringBuilder("HTTP ").append(code).append(" [").append(where).append("]");
        try {
            JSONObject err = new JSONObject(text).optJSONObject("error");
            if (err != null) {
                sb.append(" status=").append(err.optString("status"));
                sb.append(" msg=").append(err.optString("message"));
                org.json.JSONArray det = err.optJSONArray("details");
                if (det != null) {
                    for (int i = 0; i < det.length(); i++) {
                        JSONObject d = det.optJSONObject(i);
                        if (d == null) continue;
                        if (d.has("reason")) sb.append(" reason=").append(d.optString("reason"));
                        if (d.has("domain")) sb.append(" domain=").append(d.optString("domain"));
                        JSONObject md = d.optJSONObject("metadata");
                        if (md != null) {
                            if (md.has("service")) sb.append(" service=").append(md.optString("service"));
                            if (md.has("consumer")) sb.append(" consumer=").append(md.optString("consumer"));
                        }
                    }
                }
                return sb.length() > 500 ? sb.substring(0, 500) : sb.toString();
            }
        } catch (Exception ignore) { /* not JSON — fall through to raw text */ }
        String t = text == null ? "" : text.replaceAll("\\s+", " ");
        return sb.append(" ").append(t.length() > 300 ? t.substring(0, 300) : t).toString();
    }

    private static String freshIdToken(String refreshToken) throws Exception {
        String res = post("https://securetoken.googleapis.com/v1/token?key=" + FIREBASE_API_KEY,
                "application/x-www-form-urlencoded",
                "grant_type=refresh_token&refresh_token=" + java.net.URLEncoder.encode(refreshToken, "UTF-8"), null);
        String t = new JSONObject(res).optString("id_token", "");
        if (t.isEmpty()) throw new Exception("no id_token");
        return t;
    }

    private static void setErr(SharedPreferences p, String m) {
        p.edit().putString("lastError", m == null ? "" : m).putLong("lastErrorAt", System.currentTimeMillis()).apply();
    }

    /**
     * Upload everything waiting, oldest first.
     * @return true when the queue is finished (or nothing can be done by retrying), false → retry later.
     */
    static boolean uploadAll(Context c) {
        SharedPreferences p = prefs(c);
        if (!p.getBoolean("enabled", false)) return true;
        String uid = p.getString("uid", "");
        String refresh = p.getString("refreshToken", "");
        File[] items = queued(c);
        if (items.length == 0) return true;
        if (uid.isEmpty() || refresh.isEmpty()) { setErr(p, "not signed in"); return true; }
        try {
            String idToken = freshIdToken(refresh);
            for (File metaFile : items) {
                String base = metaFile.getName().substring(0, metaFile.getName().length() - 5);
                File jsonFile = new File(metaFile.getParentFile(), base + ".json");
                JSONObject meta;
                String json;
                try {
                    meta = new JSONObject(readAll(metaFile));
                    json = readAll(jsonFile);
                } catch (Exception bad) {           // corrupt / half-written item: drop it
                    metaFile.delete(); jsonFile.delete();
                    continue;
                }
                if (!uid.equals(meta.optString("uid"))) {   // belongs to another account
                    metaFile.delete(); jsonFile.delete();
                    continue;
                }
                JSONObject data = new JSONObject();
                data.put("backupJson", json);
                data.put("filename", meta.optString("filename"));
                data.put("overwrite", meta.optBoolean("overwrite", false));
                data.put("subfolder", "daily".equals(meta.optString("kind")) ? "Daily Backup" : "Session Backup");
                String res = post("https://" + REGION + "-" + PROJECT_ID + ".cloudfunctions.net/driveBackupUpload",
                        "application/json", new JSONObject().put("data", data).toString(), idToken);
                JSONObject body = new JSONObject(res);
                JSONObject result = body.optJSONObject("result");
                if (result != null && result.optBoolean("success", false)) {
                    SharedPreferences.Editor ed = p.edit();
                    long now = System.currentTimeMillis();
                    ed.putLong("lastUploadAt", now).putString("lastError", "");
                    // show the BACKUP time (when it was made), not the upload time (internet may have been late)
                    long at = meta.optLong("backupAt", now);
                    if ("daily".equals(meta.optString("kind"))) ed.putLong("lastDailyAt", Math.max(at, p.getLong("lastDailyAt", 0)));
                    else ed.putLong("lastSessionAt", Math.max(at, p.getLong("lastSessionAt", 0)));
                    ed.apply();
                    metaFile.delete(); jsonFile.delete();
                } else {
                    String why = result != null ? result.optString("reason", "failed") : "failed";
                    setErr(p, why);
                    // permission problems can't be fixed by retrying — keep the files, stop for now
                    // (the app queues/kicks again after the person re-allows Drive)
                    return true;
                }
            }
            return true;
        } catch (RetryLater r) {
            setErr(p, "offline / busy: " + r.getMessage());
            return false;
        } catch (Exception e) {
            setErr(p, String.valueOf(e.getMessage()));
            return true;
        }
    }
}
