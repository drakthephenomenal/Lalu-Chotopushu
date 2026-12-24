package app.vercel.radharadharadha.capacitor;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.*;
import android.graphics.*;
import android.os.Vibrator;
import android.widget.RemoteViews;
import java.util.Iterator;
import java.util.Locale;
import org.json.JSONObject;

public class RjWidgetProvider extends AppWidgetProvider {
    static final String TAP = "rj.widget.TAP";
    static final String MODE = "rj.widget.MODE";
    static final int GOLD = 0xFFFFD83A;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("rj_widget", Context.MODE_PRIVATE); }

    static JSONObject json(Context c, String key) {
        try { return new JSONObject(prefs(c).getString(key, "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    static String day() {
        return new java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new java.util.Date());
    }

    static synchronized void store(Context c, String data, String ack) {
        JSONObject p = json(c, "pending");
        try {
            JSONObject a = new JSONObject(ack);
            for (Iterator<String> it = a.keys(); it.hasNext();) {
                String k = it.next();
                int left = p.optInt(k) - a.optInt(k);
                if (left > 0) p.put(k, left); else p.remove(k);
            }
        } catch (Exception e) { return; }
        SharedPreferences.Editor e = prefs(c).edit().putString("data", data).putString("pending", p.toString());
        // the jap mode was changed inside the app: the widget follows it again
        try { if (!new JSONObject(data).optString("mode").equals(json(c, "data").optString("mode"))) e.remove("sel"); }
        catch (Exception x) { }
        e.commit();
    }

    /** The entry of the mode shown on the widget: the one picked on it, else the app's mode. */
    static JSONObject current(Context c) {
        JSONObject d = json(c, "data");
        org.json.JSONArray a = d.optJSONArray("modes");
        String sel = prefs(c).getString("sel", d.optString("mode", "main"));
        for (int i = 0; a != null && i < a.length(); i++)
            if (a.optJSONObject(i).optString("mode").equals(sel)) return a.optJSONObject(i);
        return d;
    }

    /** Tap on the letter: go to the next jap mode of the selected sampraday. */
    static synchronized void nextMode(Context c) {
        org.json.JSONArray a = json(c, "data").optJSONArray("modes");
        if (a == null || a.length() < 2) return;
        String now = current(c).optString("mode");
        int at = -1;
        for (int i = 0; i < a.length(); i++) if (a.optJSONObject(i).optString("mode").equals(now)) at = i;
        prefs(c).edit().putString("sel", a.optJSONObject((at + 1) % a.length()).optString("mode")).commit();
    }

    static synchronized void tap(Context c) {
        JSONObject p = json(c, "pending");
        String k = day() + "|" + current(c).optString("mode", "main");
        try { p.put(k, p.optInt(k) + 1); } catch (Exception e) { return; }
        prefs(c).edit().putString("pending", p.toString()).commit();
    }

    static long[] pat(JSONObject d, String key) {
        org.json.JSONArray a = d.optJSONArray(key);
        if (a == null || a.length() == 0) return null;
        long[] t = new long[a.length() + 1];
        for (int i = 0; i < a.length(); i++) t[i + 1] = a.optLong(i);
        return t;
    }

    static long beadNow(Context c) {
        JSONObject d = json(c, "data"), pend = json(c, "pending");
        JSONObject m = current(c);
        long n = d.optString("date").equals(day()) ? m.optLong("bead") : 0;
        n += pend.optLong(day() + "|" + m.optString("mode", "main"));
        return n;
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (MODE.equals(i.getAction())) { nextMode(c); refresh(c); return; }
        if (!TAP.equals(i.getAction())) { super.onReceive(c, i); return; }
        JSONObject d = json(c, "data");
        long ms = Math.max(1, d.optLong("ms", 108));
        tap(c);
        boolean mala = beadNow(c) % ms == 0;
        Vibrator v = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
        long[] pt = pat(d, mala ? "malaPat" : "tapPat");
        if (v != null && pt != null) v.vibrate(pt, -1, new android.media.AudioAttributes.Builder()
            .setUsage(android.media.AudioAttributes.USAGE_ALARM)
            .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        if (mala && d.optBoolean("sound")) sound(c, d.optString("soundType"));
        refresh(c);
    }

    static void sound(final Context c, final String type) {
        new Thread(new Runnable() { public void run() {
            try {
                if (type.equals("bell")) { bell(); return; }
                android.content.res.AssetFileDescriptor f = c.getAssets().openFd("public/Panchojanno Shankya.mp3");
                final android.media.MediaPlayer m = new android.media.MediaPlayer();
                m.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
                f.close();
                m.setOnCompletionListener(new android.media.MediaPlayer.OnCompletionListener() {
                    public void onCompletion(android.media.MediaPlayer x) { x.release(); } });
                m.prepare(); m.start();
            } catch (Exception e) { try { bell(); } catch (Exception e2) { } }
        } }).start();
    }

    static void bell() {
        int rate = 22050, n = rate * 2;
        short[] s = new short[n];
        double[] f = {523, 659, 784};
        for (int i = 0; i < n; i++) {
            double t = i / (double) rate, v = 0;
            for (int k = 0; k < f.length; k++) v += Math.sin(2 * Math.PI * f[k] * t) * Math.exp(-t * (2 + k));
            s[i] = (short) (v * 7000);
        }
        android.media.AudioTrack a = new android.media.AudioTrack(android.media.AudioManager.STREAM_MUSIC, rate,
            android.media.AudioFormat.CHANNEL_OUT_MONO, android.media.AudioFormat.ENCODING_PCM_16BIT, n * 2,
            android.media.AudioTrack.MODE_STATIC);
        a.write(s, 0, n);
        a.play();
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, android.os.Bundle o) { refresh(c); }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        float den = c.getResources().getDisplayMetrics().density;
        for (int id : m.getAppWidgetIds(new ComponentName(c, RjWidgetProvider.class))) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.rj_widget);
            Intent t = new Intent(c, RjWidgetProvider.class).setAction(TAP);
            PendingIntent count = PendingIntent.getBroadcast(c, 1, t, flags);
            Intent md = new Intent(c, RjWidgetProvider.class).setAction(MODE);
            v.setOnClickPendingIntent(R.id.rj_mode, PendingIntent.getBroadcast(c, 2, md, flags));
            // put the invisible mode button exactly over the letter, whatever the widget size
            android.os.Bundle o = m.getAppWidgetOptions(id);
            boolean land = c.getResources().getConfiguration().orientation == android.content.res.Configuration.ORIENTATION_LANDSCAPE;
            float w = o.getInt(land ? AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
            float h = o.getInt(land ? AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
            if (w <= 0 || h <= 0) { w = 300; h = 200; }
            // fixed compact shape; fitCenter leaves the wallpaper visible around the panel
            int tall = 564;
            float dy = -30;
            v.setImageViewBitmap(R.id.rj_art, draw(c, tall));
            float k = Math.min(w / 900f, h / tall), x = (w - 900 * k) / 2, y = (h - tall * k) / 2 + dy * k;
            v.setViewPadding(R.id.rj_modebox, Math.round((x + 700 * k) * den), Math.round((y + 162 * k) * den),
                    Math.round((w - x - 884 * k) * den), Math.round((h - y - 258 * k) * den));
            // only the round mala circle counts: three stacked rectangles that together fill it
            int[][] tap = {{R.id.rj_tapbox1, R.id.rj_tap1, 215, 85}, {R.id.rj_tapbox2, R.id.rj_tap2, 163, 163},
                    {R.id.rj_tapbox3, R.id.rj_tap3, 85, 215}};
            for (int[] r : tap) {
                v.setViewPadding(r[0], Math.round((x + (450 - r[2]) * k) * den), Math.round((y + (300 - r[3]) * k) * den),
                        Math.round((w - x - (450 + r[2]) * k) * den), Math.round((h - y - (300 + r[3]) * k) * den));
                v.setOnClickPendingIntent(r[1], count);
            }
            m.updateAppWidget(id, v);
        }
    }

    static void text(Canvas g, Paint p, String s, float x, float y, float size, int color) {
        p.setStyle(Paint.Style.FILL);
        p.setTextSize(size);
        p.setColor(color);
        p.setShadowLayer(5, 0, 2, 0xDD000000);
        g.drawText(s, x, y, p);
        p.clearShadowLayer();
    }

    static void box(Canvas g, Paint p, float l, float t, float r, float b, float rad) {
        p.setStyle(Paint.Style.FILL);
        p.setColor(Color.TRANSPARENT);
        g.drawRoundRect(new RectF(l, t, r, b), rad, rad, p);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(1.5f);
        p.setColor(0x50FFFFFF);
        g.drawRoundRect(new RectF(l, t, r, b), rad, rad, p);
    }

    static void oval(Canvas g, Paint p, float x, float y, float rx, float ry, int color) {
        p.setStyle(Paint.Style.FILL);
        p.setColor(color);
        g.drawOval(new RectF(x - rx, y - ry, x + rx, y + ry), p);
    }

    static Bitmap draw(Context c, int tall) {
        JSONObject d = json(c, "data"), pend = json(c, "pending");
        String now = day();
        long today = now.equals(d.optString("date")) ? d.optLong("today") : 0, total = d.optLong("total");
        for (Iterator<String> it = pend.keys(); it.hasNext();) {
            String k = it.next();
            total += pend.optLong(k);
            if (k.startsWith(now + "|")) today += pend.optLong(k);
        }

        Bitmap bmp = Bitmap.createBitmap(900, tall, Bitmap.Config.ARGB_8888);
        Canvas g = new Canvas(bmp);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setTextAlign(Paint.Align.CENTER);
        p.setTypeface(Typeface.SERIF);
        RectF panel = new RectF(3, 36, 897, 558);
        p.setStyle(Paint.Style.FILL);
        p.setColor(Color.TRANSPARENT);
        g.drawRoundRect(panel, 60, 60, p);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(1.5f);
        p.setColor(0x46FFFFFF);
        g.drawRoundRect(panel, 60, 60, p);
        g.translate(0, (tall - 564) / 2f - 30);   // centre the contents in the panel
        Bitmap fe = BitmapFactory.decodeResource(c.getResources(), R.drawable.rj_feather);
        if (fe != null) g.drawBitmap(fe, null, new RectF(16, 74, 16 + 462f * fe.getWidth() / fe.getHeight(), 536), p);

        // outer ring: daily target
        float cx = 450, cy = 300;
        RectF ring = new RectF(cx - 231, cy - 231, cx + 231, cy + 231);
        oval(g, p, cx, cy, 222, 222, Color.TRANSPARENT);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(6);
        p.setColor(0x46FFFFFF);
        g.drawOval(ring, p);
        // daily and lifetime progress of the jap type shown on the widget, including widget taps
        JSONObject md = current(c);
        long dayCount = (now.equals(d.optString("date")) ? md.optLong("day") : 0) + pend.optLong(now + "|" + md.optString("mode", "main"));
        long target = md.optLong("dt"), lt = d.optLong("lt"), life = d.optLong("life");
        for (Iterator<String> it = pend.keys(); it.hasNext();) life += pend.optLong(it.next());
        if (target > 0) {
            p.setColor(GOLD);
            g.drawArc(ring, -90, Math.min(360f, dayCount * 360f / target), false, p);
        }

        // inner mala, same as the app: 108 beads + sumeru; odd malas run clockwise from the right of the
        // sumeru, even malas run anticlockwise from the left, and the last 8 beads are gold
        long ms = Math.max(1, d.optLong("ms", 108));
        long bt = d.optString("date").equals(now) ? md.optLong("bead") : 0;
        bt += pend.optLong(now + "|" + md.optString("mode", "main"));
        long inMala = bt % ms, idx = bt / ms;
        boolean complete = inMala == 0 && bt > 0;
        long eff = complete ? idx - 1 : idx;
        boolean cw = eff % 2 == 0;
        long filled = complete ? 108 : inMala * 108 / ms;
        for (int i = 0; i < 108; i++) {
            // leave a 0.1 rad gap on each side so the Sumeru does not cover bead 1 or bead 108
            double step = 0.1 + i * (2 * Math.PI - 0.2) / 107;
            double a = -Math.PI / 2 + (cw ? step : -step);
            float x = cx + 190 * (float) Math.cos(a), y = cy + 190 * (float) Math.sin(a);
            boolean on = i < filled, last = i >= 100;
            oval(g, p, x, y, 4.6f, 4.6f, on ? (last ? 0xFFFFE680 : 0xFFFFC94A) : (last ? 0x8CFFD35A : 0x6EFFE6BE));
        }
        oval(g, p, cx, cy - 190, 13, 13, GOLD);          // Sumeru rim
        oval(g, p, cx, cy - 190, 11, 11, 0xFF1E5BD8);    // blue Sumeru: milestone only, never counted
        oval(g, p, cx, cy - 210, 5, 7, GOLD);

        text(g, p, "Today\u2019s Jap", cx, 232, 40, Color.WHITE);
        text(g, p, String.valueOf(today), cx, 332, today > 99999 ? 76 : 100, GOLD);
        text(g, p, (bt / ms) + " mala", cx, 384, 32, Color.WHITE);

        box(g, p, 710, 88, 874, 160, 36);
        text(g, p, target > 0 ? Math.round(dayCount * 100.0 / target) + "%" : "\u2013", 792, 139, 40, GOLD);
        box(g, p, 746, 174, 838, 246, 36);
        text(g, p, md.optString("letter", "R"), 792, 223, 36, Color.WHITE);

        Bitmap kk = BitmapFactory.decodeResource(c.getResources(), R.drawable.rj_kk_icon);
        if (kk != null) {
            // trim the empty border, then fill the free space on the right
            int w = kk.getWidth(), h = kk.getHeight(), l = w, tp = h, r = 0, bm = 0;
            for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) if ((kk.getPixel(x, y) >>> 24) > 20) {
                l = Math.min(l, x); r = Math.max(r, x + 1); tp = Math.min(tp, y); bm = Math.max(bm, y + 1);
            }
            if (r > l && bm > tp) {
                float k = Math.min(186f / (r - l), 320f / (bm - tp)), dw = (r - l) * k, dh = (bm - tp) * k;
                float left = 787 - dw / 2, top = 588 - dh;   // bottom level with the Lifetime pill
                p.setFilterBitmap(true);
                g.drawBitmap(kk, new Rect(l, tp, r, bm), new RectF(left, top, left + dw, top + dh), p);
            }
        }

        box(g, p, 252, 530, 648, 588, 29);
        String all = "Lifetime: " + total;
        p.setTextSize(36);
        text(g, p, all, cx, 571, Math.min(36f, 36f * 370 / p.measureText(all)), Color.WHITE);
        box(g, p, 26, 530, 190, 588, 29);   // bottom-left corner
        text(g, p, lt > 0 ? Math.round(life * 100.0 / lt) + "%" : "\u2013", 108, 572, 38, GOLD);
        return bmp;
    }
}
