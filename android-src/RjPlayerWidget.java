package app.vercel.radharadharadha.capacitor;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.*;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/** Always-visible player widget. ▲ / ▼ around the name pick the granth. */
public class RjPlayerWidget extends AppWidgetProvider {
    private static SharedPreferences p(Context c) { return c.getSharedPreferences("rj_player", Context.MODE_PRIVATE); }
    private static String cachedText = "";
    private static JSONArray cached = new JSONArray();

    static void saveCatalog(Context c, String json) { p(c).edit().putString("cat", json).apply(); refresh(c); }
    static JSONArray list(Context c) {
        String t = p(c).getString("cat", "[]");
        if (!t.equals(cachedText)) { try { cached = new JSONArray(t); cachedText = t; } catch (Exception e) { } }
        return cached;
    }
    private static int at(Context c) { return Math.floorMod(p(c).getInt("book", defaultBook(c)), Math.max(1, list(c).length())); }
    private static int defaultBook(Context c) {
        for (int i = 0; i < list(c).length(); i++) if (list(c).optJSONObject(i).optString("id").equals("hcj")) return i;
        return 0;
    }
    private static JSONObject book(Context c) { JSONObject o = list(c).optJSONObject(at(c)); return o != null ? o : new JSONObject(); }
    private static JSONArray files(Context c) { JSONArray a = book(c).optJSONArray("files"); return a != null ? a : new JSONArray(); }
    static String label(Context c) { return book(c).optString("title", "Open the app once"); }
    private static String key(Context c) { return "n_" + files(c).optString(0); }
    static int count(Context c) { return Math.max(1, files(c).length()); }
    static int num(Context c) { return Math.min(count(c), p(c).getInt(key(c), 1)); }
    static String file(Context c) { return files(c).optString(num(c) - 1); }
    static void pick(Context c, int i) { p(c).edit().putInt("book", i).apply(); }

    /** Point the widget at the clip the app was playing. */
    static boolean find(Context c, String file) {
        for (int i = 0; i < list(c).length(); i++) {
            JSONArray f = list(c).optJSONObject(i).optJSONArray("files");
            for (int j = 0; f != null && j < f.length(); j++)
                if (f.optString(j).equals(file)) { pick(c, i); p(c).edit().putInt(key(c), j + 1).apply(); return true; }
        }
        return false;
    }

    /** Next voice of the same stotram. */
    private static void voice(Context c) {
        String id = book(c).optString("id");
        for (int k = 1, i = at(c); k < list(c).length(); k++) {
            int j = (i + k) % list(c).length();
            if (list(c).optJSONObject(j).optString("id").equals(id)) { pick(c, j); return; }
        }
    }
    static boolean on(Context c, String key) { return p(c).getBoolean(key, key.equals("cont")); }

    static void step(Context c, int by) {
        int n = Math.floorMod(num(c) - 1 + by, count(c)) + 1;
        p(c).edit().putInt(key(c), n).apply();
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (a == null || !a.startsWith("rj.p.")) { super.onReceive(c, i); return; }
        String k = a.substring(5);
        if (k.startsWith("book")) pick(c, Math.floorMod(at(c) + (k.equals("book_up") ? -1 : 1), Math.max(1, list(c).length())));
        else if (k.equals("step_next")) step(c, 1);
        else if (k.equals("step_prev")) step(c, -1);
        else if (k.equals("alt")) voice(c);
        else p(c).edit().putBoolean(k, !on(c, k)).apply();   // loop, cont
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
        boolean nat = MediaKeepAliveService.nat, app = MediaKeepAliveService.fromApp;
        long pos = nat || app ? MediaKeepAliveService.now() : 0, dur = nat || app ? MediaKeepAliveService.duration : 0;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.rj_player_widget);
        v.setTextViewText(R.id.p_cur, time(pos));
        v.setTextViewText(R.id.p_dur, time(dur));
        v.setProgressBar(R.id.p_bar, 1000, dur > 0 ? (int) (pos * 1000 / dur) : 0, false);
        v.setTextViewText(R.id.p_title, app ? MediaKeepAliveService.title : label(c));
        v.setTextViewText(R.id.p_book, "≡");
        v.setTextViewText(R.id.p_voice, "Voice");
        v.setTextViewText(R.id.p_num, String.valueOf(num(c)));
        v.setTextViewText(R.id.p_count, "/" + count(c));
        lit(v, R.id.p_play, (nat || app) && MediaKeepAliveService.playing);
        lit(v, R.id.p_loop, on(c, "loop"));
        lit(v, R.id.p_cont, on(c, "cont"));
        v.setOnClickPendingIntent(R.id.p_play, svc(c, "play"));
        v.setOnClickPendingIntent(R.id.p_pause, svc(c, "pause"));
        v.setOnClickPendingIntent(R.id.p_cur, svc(c, "back"));
        v.setOnClickPendingIntent(R.id.p_dur, svc(c, "fwd"));
        // while playing, the arrows switch the track that is playing
        v.setOnClickPendingIntent(R.id.p_prev, nat || app ? svc(c, "prev") : self(c, "step_prev"));
        v.setOnClickPendingIntent(R.id.p_next, nat || app ? svc(c, "next") : self(c, "step_next"));
        v.setOnClickPendingIntent(R.id.p_book_up, self(c, "book_up"));
        v.setOnClickPendingIntent(R.id.p_book_down, self(c, "book_down"));
        v.setOnClickPendingIntent(R.id.p_book, PendingIntent.getActivity(c, 4,
                new Intent(c, RjPadInput.class).setAction("list").setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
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
