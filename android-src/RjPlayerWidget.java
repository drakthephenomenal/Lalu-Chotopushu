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

    static void saveCatalog(Context c, String json) {
        String before = sam(c);
        p(c).edit().putString("cat", json).apply();
        if (!before.equals(sam(c))) p(c).edit().remove("bookKey").apply();   // sampraday changed
        refresh(c);
    }
    private static String sam(Context c) { JSONObject o = list(c).optJSONObject(0); return o != null ? o.optString("sam") : ""; }
    static JSONArray list(Context c) {
        String t = p(c).getString("cat", "[]");
        if (!t.equals(cachedText)) { try { cached = new JSONArray(t); cachedText = t; } catch (Exception e) { } }
        return cached;
    }
    private static int at(Context c) {
        String key = p(c).getString("bookKey", "");
        for (int i = 0; i < list(c).length(); i++) if (list(c).optJSONObject(i).optString("key").equals(key)) return i;
        return defaultBook(c);
    }
    private static int defaultBook(Context c) {
        java.util.List<Integer> b = books(c);
        for (int i : b) if (list(c).optJSONObject(i).optString("id").equals("hcj")) return i;
        return b.isEmpty() ? 0 : b.get(0);
    }
    private static JSONObject book(Context c) { JSONObject o = list(c).optJSONObject(at(c)); return o != null ? o : new JSONObject(); }
    private static JSONArray files(Context c) { JSONArray a = book(c).optJSONArray("files"); return a != null ? a : new JSONArray(); }
    static String label(Context c) { return book(c).optString("title", "Open the app once"); }
    private static String key(Context c) { return "n_" + files(c).optString(0); }
    static int count(Context c) { return Math.max(1, files(c).length()); }
    static int num(Context c) { return Math.min(count(c), p(c).getInt(key(c), 1)); }
    static String file(Context c) { return files(c).optString(num(c) - 1); }
    static void pick(Context c, int i) {
        JSONObject o = list(c).optJSONObject(i);
        if (o != null) p(c).edit().putString("bookKey", o.optString("key")).apply();
    }

    /** First entry (main voice) of every stotram, in the app's order. */
    static java.util.List<Integer> books(Context c) {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        String last = "";
        for (int i = 0; i < list(c).length(); i++) {
            String id = list(c).optJSONObject(i).optString("id");
            if (!id.equals(last) && list(c).optJSONObject(i).optBoolean("mine")) { out.add(i); last = id; }
        }
        if (out.isEmpty())   // no audio under this sampraday: show everything rather than nothing
            for (int i = 0; i < list(c).length(); i++) {
                String id = list(c).optJSONObject(i).optString("id");
                if (!id.equals(last)) { out.add(i); last = id; }
            }
        return out;
    }
    static String name(Context c, int i) { return list(c).optJSONObject(i).optString("name"); }
    static String code(Context c) { String id = book(c).optString("id", "≡").toUpperCase(java.util.Locale.US); return id.substring(0, Math.min(4, id.length())); }
    static String id(Context c, int i) { return list(c).optJSONObject(i).optString("id"); }
    static String currentId(Context c) { return book(c).optString("id"); }
    static String head(Context c) { return book(c).optString("head", "स्तोत्र"); }

    private static void turn(Context c, int by) {
        java.util.List<Integer> b = books(c);
        if (b.isEmpty()) return;
        int now = 0;
        for (int i = 0; i < b.size(); i++) if (b.get(i) <= at(c)) now = i;
        pick(c, b.get(Math.floorMod(now + by, b.size())));
    }

    /** Pad number of the i-th clip: Hit Caturashi and Sudha Nidhi files carry it in their name. */
    private static int padOf(Context c, int i) {
        String id = book(c).optString("id");
        if (id.equals("hcj") || id.equals("rsn")) {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("(\\d+)\\.mp3$").matcher(files(c).optString(i));
            if (m.find()) return Integer.parseInt(m.group(1));
        }
        return i + 1;
    }
    static int pad(Context c) { return padOf(c, num(c) - 1); }
    static int lastPad(Context c) {
        int max = 0;
        for (int i = 0; i < count(c); i++) max = Math.max(max, padOf(c, i));
        return max;
    }
    /** Jump to a pad number, or the next one that has audio. */
    static void goPad(Context c, int n) {
        int i = 0;
        while (i < count(c) - 1 && padOf(c, i) < n) i++;
        p(c).edit().putInt(key(c), i + 1).apply();
    }

    /** Point the widget at the clip the app was playing. */
    static boolean find(Context c, String file) {
        for (int i = 0; i < list(c).length(); i++) {
            JSONArray f = list(c).optJSONObject(i).optJSONArray("files");
            for (int j = 0; f != null && j < f.length(); j++)
                if (f.optString(j).equals(file)) { pick(c, i); p(c).edit().putInt(key(c), j + 1).apply(); return true; }
        }
        return false;
    }

    /** Next voice of the same stotram, staying on the same pad; voices without that pad are skipped. */
    private static void voice(Context c) {
        String id = book(c).optString("id");
        int start = at(c), want = pad(c);
        for (int k = 1; k < list(c).length(); k++) {
            int j = (start + k) % list(c).length();
            if (!list(c).optJSONObject(j).optString("id").equals(id)) continue;
            pick(c, j);
            for (int i = 0; i < count(c); i++)
                if (padOf(c, i) == want) { p(c).edit().putInt(key(c), i + 1).apply(); return; }
        }
        pick(c, start);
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
        boolean was = MediaKeepAliveService.playing;
        if (k.startsWith("book")) turn(c, k.equals("book_up") ? -1 : 1);
        else if (k.equals("step_next")) step(c, 1);
        else if (k.equals("step_prev")) step(c, -1);
        else if (k.equals("alt")) voice(c);
        else {   // loop, cont
            boolean now = !on(c, k);
            SharedPreferences.Editor e = p(c).edit().putBoolean(k, now);
            if (now) e.putBoolean(k.equals("loop") ? "cont" : "loop", false);
            e.apply();
        }
        refresh(c);
        if (was && (k.equals("alt") || k.startsWith("book"))) {
            Intent s = new Intent(c, MediaKeepAliveService.class).setAction("rj.w.switch");
            if (android.os.Build.VERSION.SDK_INT >= 26) c.startForegroundService(s); else c.startService(s);
        }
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
        v.setTextViewText(R.id.p_book, code(c));
        String voice = book(c).optString("key").replaceFirst("^[^:]*:", "");
        v.setTextViewText(R.id.p_voice, voice.isEmpty() ? "O" : voice.equals("alt") ? "2" : voice.substring(0, 1).toUpperCase(java.util.Locale.US));
        v.setTextViewText(R.id.p_num, String.valueOf(pad(c)));
        v.setTextViewText(R.id.p_count, "/" + lastPad(c));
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
