package app.vercel.radharadharadha.capacitor;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.text.InputFilter;
import android.text.InputType;
import android.view.WindowManager;
import android.widget.EditText;

/** Small popup opened from the player widget to type a pad number. */
public class RjPadInput extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        // one theme for the popup and its text box, so the typed digits stay readable
        android.content.Context ui = new android.view.ContextThemeWrapper(this, android.R.style.Theme_DeviceDefault_Dialog_Alert);
        if ("list".equals(getIntent().getAction())) {   // pick from every stotram with audio
            org.json.JSONArray all = RjPlayerWidget.list(this);
            String[] names = new String[all.length()];
            for (int i = 0; i < names.length; i++) names[i] = all.optJSONObject(i).optString("title");
            AlertDialog pick = new AlertDialog.Builder(ui).setTitle("S&V audio")
                    .setItems(names, (x, i) -> { RjPlayerWidget.pick(this, i); RjPlayerWidget.refresh(this); })
                    .create();
            pick.setOnDismissListener(x -> finish());
            pick.show();
            return;
        }
        final EditText in = new EditText(ui);
        in.setInputType(InputType.TYPE_CLASS_NUMBER);
        in.setFilters(new InputFilter[]{new InputFilter.LengthFilter(3)});
        in.setHint("1 – " + RjPlayerWidget.count(this));
        AlertDialog d = new AlertDialog.Builder(ui)
                .setTitle(RjPlayerWidget.label(this) + " pad number")
                .setView(in)
                .setPositiveButton("▶ Play", (x, w) -> go(in.getText().toString()))
                .setNegativeButton("Cancel", null)
                .create();
        d.setOnDismissListener(x -> finish());
        d.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE);
        d.show();
        in.requestFocus();
    }

    private void go(String text) {
        if (text.isEmpty()) return;
        int n = Math.max(1, Math.min(RjPlayerWidget.count(this), Integer.parseInt(text)));
        RjPlayerWidget.step(this, n - RjPlayerWidget.num(this));
        RjPlayerWidget.refresh(this);
        Intent i = new Intent(this, MediaKeepAliveService.class).setAction("rj.w.play");
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
    }
}
