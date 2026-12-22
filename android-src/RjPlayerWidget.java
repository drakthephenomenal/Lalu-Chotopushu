package app.vercel.radharadharadha.capacitor;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.*;
import android.widget.RemoteViews;

/** Always-visible player widget. ▲ / ▼ around the name pick the granth. */
public class RjPlayerWidget extends AppWidgetProvider {
    // label, file prefix, number of tracks, second voice prefix, tracks in that voice
    private static final Object[][] LIST = {
        {"HCJ", "hcj", 84, "hcj_ankit", 40}, {"RSN", "rsn", 270, "", 0}, {"GMS", "gms", 33, "gms_alt", 32},
        {"NKC", "nkc", 22, "", 0}, {"RKS", "rks", 19, "", 0}, {"VS2", "vs2", 15, "", 0},
        {"BSS", "bss", 11, "", 0}, {"SPS", "sps", 11, "", 0}, {"YMS", "yms", 9, "", 0}};

    private static SharedPreferences p(Context c) { return c.getSharedPreferences("rj_player", Context.MODE_PRIVATE); }
    private static Object[] book(Context c) { return LIST[p(c).getInt("book", 0) % LIST.length]; }
    static String label(Context c) { return (String) book(c)[0]; }
    private static boolean alt(Context c) { return on(c, "alt") && (int) book(c)[4] > 0; }
    static int count(Context c) { return (int) book(c)[alt(c) ? 4 : 2]; }
    static int num(Context c) { return Math.min(count(c), p(c).getInt("n_" + label(c), 1)); }
    static String file(Context c) { return (String) book(c)[alt(c) ? 3 : 1] + "_" + num(c) + ".mp3"; }
    static boolean on(Context c, String key) { return p(c).getBoolean(key, key.equals("cont")); }

    static void step(Context c, int by) {
        int n = Math.floorMod(num(c) - 1 + by, count(c)) + 1;
        p(c).edit().putInt("n_" + label(c), n).apply();
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (a == null || !a.startsWith("rj.p.")) { super.onReceive(c, i); return; }
        String k = a.substring(5);
        if (k.startsWith("book")) p(c).edit().putInt("book",
                Math.floorMod(p(c).getInt("book", 0) + (k.equals("book_up") ? -1 : 1), LIST.length)).apply();
        else if (k.equals("step_next")) step(c, 1);
        else if (k.equals("step_prev")) step(c, -1);
        else p(c).edit().putBoolean(k, !on(c, k)).apply();   // loop, cont, alt
        refresh(c);
    }

    private static PendingIntent self(Context c, String k) {
        return PendingIntent.getBroadcast(c, k.hashCode(), new Intent(c, RjPlayerWidget.class).setAction("rj.p." + k),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent svc(Context c, String k) {
        Intent i = new Intent(c, MediaKeepAliveService.class).setAction("rj.w." + k);
        int f = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return android.os.Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, k.hashCode(), i, f)
                : PendingIntent.getService(c, k.hashCode(), i, f);
    }

    private static String time(long ms) { return (ms / 60000) + ":" + String.format(java.util.Locale.US, "%02d", ms / 1000 % 60); }

    static void refresh(Context c) {
        boolean nat = MediaKeepAliveService.nat;
        long pos = nat ? MediaKeepAliveService.position : 0, dur = nat ? MediaKeepAliveService.duration : 0;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.rj_player_widget);
        v.setTextViewText(R.id.p_cur, time(pos));
        v.setTextViewText(R.id.p_dur, time(dur));
        v.setProgressBar(R.id.p_bar, 1000, dur > 0 ? (int) (pos * 1000 / dur) : 0, false);
        v.setTextViewText(R.id.p_book, label(c));
        v.setTextViewText(R.id.p_voice, alt(c) ? "Ankit/Alt" : "Original");
        v.setTextViewText(R.id.p_num, String.valueOf(num(c)));
        v.setTextViewText(R.id.p_count, "/" + count(c));
        lit(v, R.id.p_play, nat && MediaKeepAliveService.playing);
        lit(v, R.id.p_loop, on(c, "loop"));
        lit(v, R.id.p_cont, on(c, "cont"));
        v.setOnClickPendingIntent(R.id.p_play, svc(c, "play"));
        v.setOnClickPendingIntent(R.id.p_pause, svc(c, "pause"));
        v.setOnClickPendingIntent(R.id.p_cur, svc(c, "back"));
        v.setOnClickPendingIntent(R.id.p_dur, svc(c, "fwd"));
        // while playing, the arrows switch the track that is playing
        v.setOnClickPendingIntent(R.id.p_prev, nat ? svc(c, "prev") : self(c, "step_prev"));
        v.setOnClickPendingIntent(R.id.p_next, nat ? svc(c, "next") : self(c, "step_next"));
        v.setOnClickPendingIntent(R.id.p_book_up, self(c, "book_up"));
        v.setOnClickPendingIntent(R.id.p_book_down, self(c, "book_down"));
        v.setOnClickPendingIntent(R.id.p_voice, self(c, "alt"));
        v.setOnClickPendingIntent(R.id.p_loop, self(c, "loop"));
        v.setOnClickPendingIntent(R.id.p_cont, self(c, "cont"));
        v.setOnClickPendingIntent(R.id.p_num, PendingIntent.getActivity(c, 3,
                new Intent(c, RjPadInput.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, RjPlayerWidget.class), v);
    }

    private static void lit(RemoteViews v, int id, boolean on) {
        v.setInt(id, "setBackgroundResource", on ? R.drawable.rj_btn_on : R.drawable.rj_btn);
        v.setTextColor(id, on ? 0xFF070B1A : 0xFFFFD83A);
    }
}
