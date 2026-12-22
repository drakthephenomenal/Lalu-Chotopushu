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
            java.util.List<Integer> books = RjPlayerWidget.books(this);
            String[] names = new String[books.size()];
            for (int i = 0; i < names.length; i++) names[i] = RjPlayerWidget.name(this, books.get(i));
            int now = -1;
            for (int i = 0; i < names.length; i++) if (RjPlayerWidget.id(this, books.get(i)).equals(RjPlayerWidget.currentId(this))) now = i;
            AlertDialog pick = new AlertDialog.Builder(ui).setTitle(RjPlayerWidget.head(this))
                    .setSingleChoiceItems(names, now, (x, i) -> {
                        boolean was = MediaKeepAliveService.playing;
                        RjPlayerWidget.pick(this, books.get(i));
                        RjPlayerWidget.refresh(this);
                        if (was) play();
                        x.dismiss();
                    })
                    .create();
            if (names.length == 0) pick.setMessage("Open the app once");
            pick.setOnDismissListener(x -> finish());
            pick.show();
            return;
        }
        final EditText in = new EditText(ui);
        in.setInputType(InputType.TYPE_CLASS_NUMBER);
        in.setFilters(new InputFilter[]{new InputFilter.LengthFilter(3)});
        in.setHint("1 – " + RjPlayerWidget.lastPad(this));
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
        RjPlayerWidget.goPad(this, Integer.parseInt(text));
        RjPlayerWidget.refresh(this);
        play();
    }

    private void play() {
        Intent i = new Intent(this, MediaKeepAliveService.class).setAction("rj.w.switch");
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
    }
}
