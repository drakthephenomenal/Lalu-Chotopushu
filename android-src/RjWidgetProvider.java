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
        prefs(c).edit().putString("data", data).putString("pending", p.toString()).commit();
    }

    static synchronized void tap(Context c) {
        JSONObject p = json(c, "pending");
        String k = day() + "|" + json(c, "data").optString("mode", "main");
        try { p.put(k, p.optInt(k) + 1); } catch (Exception e) { return; }
        prefs(c).edit().putString("pending", p.toString()).commit();
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (!TAP.equals(i.getAction())) { super.onReceive(c, i); return; }
        tap(c);
        Vibrator v = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
        if (v != null) v.vibrate(30);
        refresh(c);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

    static void refresh(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.rj_widget);
        v.setImageViewBitmap(R.id.rj_art, draw(c));
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        v.setOnClickPendingIntent(R.id.rj_root, PendingIntent.getActivity(c, 0, open, flags));
        Intent t = new Intent(c, RjWidgetProvider.class).setAction(TAP);
        v.setOnClickPendingIntent(R.id.rj_tap, PendingIntent.getBroadcast(c, 1, t, flags));
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, RjWidgetProvider.class), v);
    }

    static void text(Canvas g, Paint p, String s, float x, float y, float size, int color) {
        p.setStyle(Paint.Style.FILL);
        p.setTextSize(size);
        p.setColor(color);
        p.setShadowLayer(4, 0, 2, 0xAA000000);
        g.drawText(s, x, y, p);
        p.clearShadowLayer();
    }

    static void box(Canvas g, Paint p, float l, float t, float r, float b, float rad) {
        p.setStyle(Paint.Style.FILL);
        p.setColor(0x660B1330);
        g.drawRoundRect(new RectF(l, t, r, b), rad, rad, p);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(3);
        p.setColor(0x99FFFFFF);
        g.drawRoundRect(new RectF(l, t, r, b), rad, rad, p);
    }

    static void oval(Canvas g, Paint p, float x, float y, float rx, float ry, int color) {
        p.setStyle(Paint.Style.FILL);
        p.setColor(color);
        g.drawOval(new RectF(x - rx, y - ry, x + rx, y + ry), p);
    }

    static void feather(Canvas g, Paint p) {
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(2);
        p.setStrokeCap(Paint.Cap.ROUND);
        for (int i = 0; i < 46; i++) {
            float y = 130 + i * 8, x = 112 + (float) Math.pow(i / 46.0, 3) * 100;
            float len = 92 - i * 1.2f;
            p.setColor(i % 2 == 0 ? 0xDD3E9B35 : 0xDD8DBB3A);
            for (int side = -1; side <= 1; side += 2) {
                Path b = new Path();
                b.moveTo(x, y);
                b.quadTo(x + side * len * 0.6f, y - 20, x + side * len, y - 75);
                g.drawPath(b, p);
            }
        }
        p.setStrokeWidth(5);
        p.setColor(0xFFC9B458);
        Path q = new Path();
        q.moveTo(110, 170);
        q.quadTo(100, 440, 225, 540);
        g.drawPath(q, p);
        oval(g, p, 112, 190, 72, 98, 0xEE2FA84F);
        oval(g, p, 112, 196, 55, 76, 0xFFC98A32);
        oval(g, p, 112, 208, 39, 49, 0xFF18B5D8);
        oval(g, p, 112, 216, 26, 33, 0xFF14208C);
    }

    static Bitmap draw(Context c) {
        JSONObject d = json(c, "data"), pend = json(c, "pending");
        String now = day();
        long today = now.equals(d.optString("date")) ? d.optLong("today") : 0, total = d.optLong("total");
        for (Iterator<String> it = pend.keys(); it.hasNext();) {
            String k = it.next();
            total += pend.optLong(k);
            if (k.startsWith(now + "|")) today += pend.optLong(k);
        }
        long target = d.optLong("target");

        Bitmap bmp = Bitmap.createBitmap(900, 600, Bitmap.Config.ARGB_8888);
        Canvas g = new Canvas(bmp);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setTextAlign(Paint.Align.CENTER);
        p.setTypeface(Typeface.SERIF);
        box(g, p, 8, 30, 892, 594, 60);
        feather(g, p);

        // outer ring: daily target
        float cx = 450, cy = 300;
        RectF ring = new RectF(cx - 228, cy - 228, cx + 228, cy + 228);
        oval(g, p, cx, cy, 214, 214, 0x88101A3C);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(18);
        p.setColor(0x66FFFFFF);
        g.drawOval(ring, p);
        if (target > 0) {
            p.setColor(GOLD);
            g.drawArc(ring, -90, Math.min(360f, today * 360f / target), false, p);
        }

        // inner mala: 108 beads + sumeru at the top
        long done = today % 108 == 0 && today > 0 ? 108 : today % 108;
        for (int i = 1; i <= 108; i++) {
            double a = -Math.PI / 2 + 2 * Math.PI * i / 109;
            float x = cx + 190 * (float) Math.cos(a), y = cy + 190 * (float) Math.sin(a);
            oval(g, p, x, y, 5.4f, 5.4f, i <= done ? 0xFFFFC94A : 0xFF8A5A2B);
        }
        oval(g, p, cx, cy - 190, 17, 17, 0xFFB9722F);
        oval(g, p, cx, cy - 211, 6, 8, GOLD);

        text(g, p, "Today\u2019s Jap", cx, 232, 40, Color.WHITE);
        text(g, p, String.valueOf(today), cx, 332, today > 99999 ? 76 : 100, GOLD);
        text(g, p, (today / 108) + " mala", cx, 384, 32, Color.WHITE);

        box(g, p, 710, 62, 874, 134, 36);
        text(g, p, target > 0 ? (today * 100 / target) + "%" : "\u2013", 792, 113, 46, GOLD);
        box(g, p, 746, 150, 838, 222, 36);
        text(g, p, d.optString("letter", "R"), 792, 199, 36, Color.WHITE);

        box(g, p, 252, 530, 648, 588, 29);
        text(g, p, "Lifetime: " + total, cx, 571, 36, Color.WHITE);
        return bmp;
    }
}
