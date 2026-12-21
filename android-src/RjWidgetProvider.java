package app.vercel.radharadharadha.capacitor;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import java.util.Calendar;

public class RjWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

    static void refresh(Context c) {
        SharedPreferences p = c.getSharedPreferences("rj_widget", Context.MODE_PRIVATE);
        Calendar d = Calendar.getInstance();
        String now = d.get(Calendar.YEAR) + "-" + (d.get(Calendar.MONTH) + 1) + "-" + d.get(Calendar.DAY_OF_MONTH);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.rj_widget);
        v.setTextViewText(R.id.rj_today, now.equals(p.getString("date", "")) ? p.getString("today", "0") : "0");
        v.setTextViewText(R.id.rj_total, "Lifetime: " + p.getString("total", "0"));
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        v.setOnClickPendingIntent(R.id.rj_root, PendingIntent.getActivity(c, 0, open,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, RjWidgetProvider.class), v);
    }
}
