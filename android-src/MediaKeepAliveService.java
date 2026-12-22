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
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/** Native Android media notification and foreground keep-alive for RadhaNaam playback. */
public class MediaKeepAliveService extends Service {
    public static volatile boolean running = false;
    private static final String CHANNEL = "rj_media_playback";
    private static final int NOTIFICATION_ID = 7411;
    static final String ACTION_PLAY = "app.vercel.radharadharadha.MEDIA_PLAY";
    static final String ACTION_PAUSE = "app.vercel.radharadharadha.MEDIA_PAUSE";
    static final String ACTION_PREVIOUS = "app.vercel.radharadharadha.MEDIA_PREVIOUS";
    static final String ACTION_NEXT = "app.vercel.radharadharadha.MEDIA_NEXT";
    private PowerManager.WakeLock wl;
    private MediaSession mediaSession;
    private String currentTitle = "RadhaNaam SudhaRasam";
    private boolean isPlaying = true;

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override
    public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= 21) {
            mediaSession = new MediaSession(this, "RadhaNaamSudhaRasam");
            mediaSession.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
            mediaSession.setCallback(new MediaSession.Callback() {
                @Override public void onPlay() { dispatch(ACTION_PLAY); }
                @Override public void onPause() { dispatch(ACTION_PAUSE); }
                @Override public void onSkipToNext() { dispatch(ACTION_NEXT); }
                @Override public void onSkipToPrevious() { dispatch(ACTION_PREVIOUS); }
            });
            mediaSession.setActive(true);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null) {
            String action = intent.getAction();
            if (ACTION_PLAY.equals(action) || ACTION_PAUSE.equals(action) || ACTION_NEXT.equals(action) || ACTION_PREVIOUS.equals(action)) {
                dispatch(action);
            }
            String title = intent.getStringExtra("title");
            if (title != null && !title.trim().isEmpty()) currentTitle = title;
        }
        showNotification();
        running = true;
        acquireWakeLock();
        return START_NOT_STICKY;
    }

    private void dispatch(String action) {
        if (ACTION_PLAY.equals(action)) isPlaying = true;
        else if (ACTION_PAUSE.equals(action)) isPlaying = false;
        MediaKeepAlivePlugin.dispatchMediaAction(action);
        updatePlaybackState();
        showNotification();
    }

    private void acquireWakeLock() {
        try {
            if (wl == null) {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "RadhaNaamJap:media");
                wl.setReferenceCounted(false);
            }
            if (!wl.isHeld()) wl.acquire(6 * 60 * 60 * 1000L);
        } catch (Exception ignored) { }
    }

    private PendingIntent actionIntent(String action, int requestCode) {
        Intent i = new Intent(this, MediaKeepAliveService.class);
        i.setAction(action);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getService(this, requestCode, i, flags);
    }

    private void updatePlaybackState() {
        if (mediaSession == null || Build.VERSION.SDK_INT < 21) return;
        long actions = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE
                | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS;
        PlaybackState state = new PlaybackState.Builder()
                .setActions(actions)
                .setState(isPlaying ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f)
                .build();
        mediaSession.setPlaybackState(state);
        mediaSession.setMetadata(new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, currentTitle)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, "RadhaNaam SudhaRasam")
                .build());
    }

    private void showNotification() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null && nm.getNotificationChannel(CHANNEL) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL, "Background playback", NotificationManager.IMPORTANCE_LOW);
                ch.setShowBadge(false);
                nm.createNotificationChannel(ch);
            }
        }
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent contentIntent = PendingIntent.getActivity(this, 0, open, piFlags);
        int icon = getResources().getIdentifier("ic_stat_notify", "drawable", getPackageName());
        if (icon == 0) icon = android.R.drawable.ic_media_play;
        Bitmap largeIcon = null;
        try { largeIcon = BitmapFactory.decodeResource(getResources(), icon); } catch (Exception ignored) { }

        Notification.Builder b = (Build.VERSION.SDK_INT >= 26)
                ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        b.setSmallIcon(icon)
         .setLargeIcon(largeIcon)
         .setContentTitle(currentTitle)
         .setContentText("RadhaNaam SudhaRasam")
         .setContentIntent(contentIntent)
         .setOngoing(isPlaying)
         .setOnlyAlertOnce(true)
         .setShowWhen(false)
         .setCategory(Notification.CATEGORY_TRANSPORT);

        if (Build.VERSION.SDK_INT >= 21 && mediaSession != null) {
            b.addAction(android.R.drawable.ic_media_previous, "Previous", actionIntent(ACTION_PREVIOUS, 1));
            b.addAction(isPlaying ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                    isPlaying ? "Pause" : "Play", actionIntent(isPlaying ? ACTION_PAUSE : ACTION_PLAY, 2));
            b.addAction(android.R.drawable.ic_media_next, "Next", actionIntent(ACTION_NEXT, 3));
            b.setStyle(new Notification.MediaStyle()
                    .setMediaSession(mediaSession.getSessionToken())
                    .setShowActionsInCompactView(0, 1, 2));
        }
        Notification n = b.build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOTIFICATION_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(NOTIFICATION_ID, n);
        updatePlaybackState();
    }

    @Override
    public void onDestroy() {
        running = false;
        try { if (mediaSession != null) { mediaSession.setActive(false); mediaSession.release(); mediaSession = null; } } catch (Exception ignored) { }
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Exception ignored) { }
        try { stopForeground(true); } catch (Exception ignored) { }
        super.onDestroy();
    }
}
