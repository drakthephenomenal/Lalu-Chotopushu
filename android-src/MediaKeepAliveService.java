package app.vercel.radharadharadha.capacitor;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.drawable.Icon;
import android.content.res.AssetFileDescriptor;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.os.Handler;
import android.os.Looper;
import java.io.File;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/**
 * Foreground "media playback" service with a real media player (MediaSession +
 * MediaStyle notification). It keeps audio alive with the screen off and shows
 * play / pause / previous / next / seek on the lock screen and notification shade.
 * Driven by player-bridge.js through MediaKeepAlivePlugin.
 */
public class MediaKeepAliveService extends Service {
    public static volatile boolean running = false;
    private static final String CHANNEL = "rj_media_playback";
    private static final String ACTION = "rj.media.";
    private static final int ID = 7411;
    private static MediaKeepAliveService instance;

    // latest state sent from JS
    static String title = "RadhaNaam SudhaRasam", subtitle = "RadhaNaam SudhaRasam";
    static boolean fromApp = false, playing = false, canSkip = false, canSeek = false;
    static long position = 0, duration = 0;

    static String appFile = "";
    static long sentAt = 0;
    private int resumeAt = 0;
    private PowerManager.WakeLock wl;
    private MediaSession session;
    private Bitmap art;

    @Override public IBinder onBind(Intent intent) { return null; }

    /** Redraw without starting the service again (safe while in the background). */
    static boolean refresh() {
        final MediaKeepAliveService s = instance;
        if (s == null) return false;
        s.publish();
        return true;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null && nm.getNotificationChannel(CHANNEL) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL, "Background playback", NotificationManager.IMPORTANCE_LOW);
                ch.setShowBadge(false);
                nm.createNotificationChannel(ch);
            }
        }
        art = makeArt();
        session = new MediaSession(this, "RadhaNaam");
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { send("play", 0); }
            @Override public void onPause() { send("pause", 0); }
            @Override public void onSkipToNext() { send("next", 0); }
            @Override public void onSkipToPrevious() { send("prev", 0); }
            @Override public void onSeekTo(long pos) { if (nat) natSeek((int) pos); else send("seek", pos); }
            @Override public void onStop() { close(); }
            @Override public void onCustomAction(String a, android.os.Bundle extras) { if ("close".equals(a)) close(); }
        });
        session.setActive(true);
        instance = this;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        publish();   // must call startForeground quickly after every start
        String a = intent != null ? intent.getAction() : null;
        if (a != null && a.startsWith("rj.w.") && !a.equals("rj.w.switch") && fromApp) {   // widget controls the app's player
            String w = a.substring(5);
            if (w.equals("back") || w.equals("fwd")) MediaKeepAlivePlugin.emit("seek", now() + (w.equals("fwd") ? 10000 : -10000));
            else MediaKeepAlivePlugin.emit(w, 0);
            return START_NOT_STICKY;
        }
        if (a != null && a.startsWith("rj.w.")) {
            String w = a.substring(5);
            if (w.equals("play") || w.equals("switch")) natPlay();
            else if (nat && w.equals("pause")) natPause();
            else if (nat && (w.equals("next") || w.equals("prev"))) natGo(w.equals("next") ? 1 : -1);
            else if (nat && (w.equals("back") || w.equals("fwd"))) natSeek((int) position + (w.equals("fwd") ? 10000 : -10000));
            else if (!nat) stopSelf();
            return START_NOT_STICKY;
        }
        if (a != null && a.startsWith(ACTION)) {
            String cmd = a.substring(ACTION.length());
            if ("close".equals(cmd)) close(); else send(cmd, 0);
        }
        return START_NOT_STICKY;
    }

    static long now() {
        if (!fromApp || !playing) return position;
        long t = position + android.os.SystemClock.elapsedRealtime() - sentAt;
        return duration > 0 ? Math.min(t, duration) : t;
    }

    /** App swiped away: the service takes over the same clip at the same place. */
    @Override
    public void onTaskRemoved(Intent root) {
        if (!fromApp || !RjPlayerWidget.find(this, appFile)) { if (fromApp) stopSelf(); return; }
        boolean was = playing;
        resumeAt = (int) now();
        nat = true; fromApp = false;
        natPlay();
        if (!was) natPause();
    }

    private void send(String cmd, long pos) {
        if (!nat) { MediaKeepAlivePlugin.emit(cmd, pos); return; }
        if (cmd.equals("play")) natPlay(); else if (cmd.equals("pause")) natPause();
        else if (cmd.equals("next")) natGo(1); else if (cmd.equals("prev")) natGo(-1);
    }

    // ── Player behind the home-screen player widget (works with the app closed) ──
    static volatile boolean nat = false;
    private MediaPlayer mp;
    private String loaded = "";
    private boolean ready;
    private final Handler tick = new Handler(Looper.getMainLooper());
    private final Runnable beat = new Runnable() { public void run() {
        if (fromApp && playing) { RjPlayerWidget.refresh(MediaKeepAliveService.this); tick.postDelayed(this, 1000); return; }
        if (mp == null || !ready || !playing) return;
        position = mp.getCurrentPosition();
        RjPlayerWidget.refresh(MediaKeepAliveService.this);
        tick.postDelayed(this, 1000);
    } };

    private void show() { publish(); }

    private void natPlay() {
        if (!nat) MediaKeepAlivePlugin.emit("pause", 0);   // stop whatever the app is playing
        nat = true; fromApp = false; playing = true; canSkip = true; canSeek = true;
        String file = RjPlayerWidget.file(this);
        title = RjPlayerWidget.label(this);
        subtitle = RjPlayerWidget.pad(this) + " / " + RjPlayerWidget.lastPad(this);
        if (file.equals(loaded) && mp != null) { if (ready) mp.start(); show(); return; }
        release();
        loaded = file; position = 0; duration = 0;
        mp = new MediaPlayer();
        try {
            File saved = new File(getFilesDir(), "offline/" + file);   // downloaded in the app
            if (saved.exists()) mp.setDataSource(saved.getPath());
            else try (AssetFileDescriptor f = getAssets().openFd("public/" + file)) {
                mp.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
            } catch (java.io.IOException notPacked) {
                mp.setDataSource("https://radharadharadha.vercel.app/" + android.net.Uri.encode(file, "/"));
            }
            mp.setOnPreparedListener(m -> { ready = true; duration = m.getDuration(); if (resumeAt > 0) { m.seekTo(resumeAt); position = resumeAt; resumeAt = 0; } if (playing) m.start(); show(); });
            mp.setOnCompletionListener(m -> {
                if (RjPlayerWidget.on(this, "loop")) { m.start(); show(); }
                else if (RjPlayerWidget.on(this, "cont") && RjPlayerWidget.num(this) < RjPlayerWidget.count(this)) natGo(1);
                else { position = 0; m.seekTo(0); natPause(); }
            });
            mp.setOnErrorListener((m, a, b) -> { release(); playing = false; show(); return true; });
            mp.prepareAsync();
        } catch (Exception e) { release(); playing = false; }
        show();
    }

    private void natPause() {
        playing = false;
        if (mp != null && ready) { if (mp.isPlaying()) mp.pause(); position = mp.getCurrentPosition(); }
        show();
    }

    private void natSeek(int ms) {
        if (mp == null || !ready) return;
        position = Math.max(0, Math.min(ms, (int) duration));
        mp.seekTo((int) position);
        show();
    }

    private void natGo(int step) {
        RjPlayerWidget.step(this, step);
        release();
        position = 0; duration = 0;
        natPlay();
    }

    private void release() {
        loaded = ""; ready = false;
        if (mp != null) { mp.release(); mp = null; }
    }

    /** The app started its own audio: the widget player steps aside. */
    static void leaveNative() {
        MediaKeepAliveService s = instance;
        nat = false;
        if (s != null) { s.release(); s.tick.removeCallbacks(s.beat); RjPlayerWidget.refresh(s); }
    }

    private void close() {
        send("stop", 0);
        stopSelf();
    }

    /** Peacock feather on a dark square (the app icon is already shown as the badge on it). */
    private Bitmap makeArt() {
        int res = getResources().getIdentifier("rj_feather", "drawable", getPackageName());
        if (res == 0) return null;
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inScaled = false;
        Bitmap logo = BitmapFactory.decodeResource(getResources(), res, o);
        if (logo == null) return null;
        Bitmap out = Bitmap.createBitmap(512, 512, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(out);
        c.drawColor(0xFF070B1A);
        c.drawBitmap(logo, null, new android.graphics.Rect(103, 1, 409, 511),
                new android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG | android.graphics.Paint.ANTI_ALIAS_FLAG));
        return out;
    }

    private PendingIntent action(String cmd) {
        Intent i = new Intent(this, MediaKeepAliveService.class).setAction(ACTION + cmd);
        int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getService(this, cmd.hashCode(), i, f);
    }

    @SuppressWarnings("deprecation")
    private Notification.Action button(int icon, String label, String cmd) {
        if (Build.VERSION.SDK_INT >= 23)
            return new Notification.Action.Builder(Icon.createWithResource(this, icon), label, action(cmd)).build();
        return new Notification.Action.Builder(icon, label, action(cmd)).build();
    }

    void publish() {
        RjPlayerWidget.refresh(this);
        tick.removeCallbacks(beat); tick.postDelayed(beat, 1000);
        MediaMetadata.Builder md = new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, title)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, subtitle)
                .putLong(MediaMetadata.METADATA_KEY_DURATION, duration > 0 ? duration : -1);
        if (art != null) md.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, art);
        session.setMetadata(md.build());

        long acts = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP;
        if (canSkip) acts |= PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS;
        if (canSeek) acts |= PlaybackState.ACTION_SEEK_TO;
        session.setPlaybackState(new PlaybackState.Builder()
                .setActions(acts)
                .setState(playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, position, playing ? 1f : 0f)
                .addCustomAction("close", "Close", android.R.drawable.ic_menu_close_clear_cancel)
                .build());

        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        Notification.Builder b = (Build.VERSION.SDK_INT >= 26) ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        int icon = getResources().getIdentifier("ic_notify_color", "drawable", getPackageName());
        if (icon == 0) icon = android.R.drawable.ic_media_play;

        Notification.MediaStyle style = new Notification.MediaStyle().setMediaSession(session.getSessionToken());
        if (canSkip) b.addAction(button(android.R.drawable.ic_media_previous, "Previous", "prev"));
        b.addAction(playing ? button(android.R.drawable.ic_media_pause, "Pause", "pause")
                            : button(android.R.drawable.ic_media_play, "Play", "play"));
        if (canSkip) b.addAction(button(android.R.drawable.ic_media_next, "Next", "next"));
        b.addAction(button(android.R.drawable.ic_menu_close_clear_cancel, "Close", "close"));
        style.setShowActionsInCompactView(canSkip ? new int[]{0, 1, 2} : new int[]{0});

        b.setSmallIcon(icon).setContentTitle(title).setContentText(subtitle)
         .setContentIntent(PendingIntent.getActivity(this, 0, open, f))
         .setStyle(style).setOngoing(true).setShowWhen(false).setOnlyAlertOnce(true)
         .setVisibility(Notification.VISIBILITY_PUBLIC)
         .setCategory(Notification.CATEGORY_TRANSPORT);
        if (art != null) b.setLargeIcon(art);
        Notification n = b.build();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(ID, n);
        }
        running = true;
        try {
            if (wl == null) {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "RadhaNaamJap:media");
                wl.setReferenceCounted(false);
            }
            // hold the CPU only while something is actually playing
            if (playing) wl.acquire(6 * 60 * 60 * 1000L);
            else if (wl.isHeld()) wl.release();
        } catch (Exception e) { /* best effort */ }
    }

    @Override
    public void onDestroy() {
        running = false;
        instance = null;
        nat = false; fromApp = false; playing = false; position = 0;
        tick.removeCallbacks(beat); release();
        RjPlayerWidget.refresh(this);
        try { if (session != null) session.release(); } catch (Exception e) {}
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Exception e) {}
        try { stopForeground(true); } catch (Exception e) {}
        super.onDestroy();
    }
}
