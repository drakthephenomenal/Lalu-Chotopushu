package app.vercel.radharadharadha.capacitor;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/**
 * "Upload Backup" file picker.
 *   pick({ source: "local" }) -> system file picker that starts inside Download/Radha Jap Backup
 *                                (the user can still browse any other folder).
 *   pick({ source: "drive" }) -> opens Google Drive's own picker straight away (browse all of Drive).
 *                                If the Drive app is missing it falls back to the normal system picker,
 *                                where Drive is in the left menu.
 * Resolves { text, name } with the file contents, or { cancelled: true }.
 */
@CapacitorPlugin(name = "BackupPicker")
public class BackupPickerPlugin extends Plugin {

    private static final String DRIVE_PACKAGE = "com.google.android.apps.docs";
    private static final int MAX_BYTES = 20 * 1024 * 1024;   // a backup is tens of KB; 20 MB is a safe ceiling
    private static final String[] MIME_TYPES = {
            "application/json", "text/plain", "text/json", "application/octet-stream"
    };

    @PluginMethod
    public void pick(PluginCall call) {
        boolean drive = "drive".equals(call.getString("source", "local"));
        Activity act = getActivity();
        if (act == null) { call.reject("No activity"); return; }

        if (drive) {
            // Google Drive's own picker (shows all of Drive, with folders)
            try {
                Intent d = new Intent(Intent.ACTION_GET_CONTENT);
                d.addCategory(Intent.CATEGORY_OPENABLE);
                d.setType("*/*");
                d.putExtra(Intent.EXTRA_MIME_TYPES, MIME_TYPES);
                d.setPackage(DRIVE_PACKAGE);
                startActivityForResult(call, d, "pickResult");
                return;
            } catch (ActivityNotFoundException | SecurityException e) {
                // Drive app not installed / not allowed to pick -> normal picker below
            }
        }

        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        i.putExtra(Intent.EXTRA_MIME_TYPES, MIME_TYPES);
        if (!drive && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                // start inside Download/Radha Jap Backup (ignored by Android if the folder does not exist)
                i.putExtra(DocumentsContract.EXTRA_INITIAL_URI, DocumentsContract.buildDocumentUri(
                        "com.android.externalstorage.documents", "primary:Download/Radha Jap Backup"));
            } catch (Throwable ignore) { /* picker just opens at its default place */ }
        }
        try {
            startActivityForResult(call, i, "pickResult");
        } catch (Throwable t) {
            call.reject("Could not open the file picker: " + t.getMessage());
        }
    }

    @ActivityCallback
    private void pickResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result == null || result.getResultCode() != Activity.RESULT_OK
                || result.getData() == null || result.getData().getData() == null) {
            JSObject r = new JSObject();
            r.put("cancelled", true);
            call.resolve(r);
            return;
        }
        Uri uri = result.getData().getData();
        try {
            String name = "";
            try (Cursor c = getContext().getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
                if (c != null && c.moveToFirst()) name = c.getString(0);
            } catch (Throwable ignore) { }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
                if (in == null) { call.reject("Could not open that file."); return; }
                byte[] buf = new byte[16 * 1024];
                int n;
                while ((n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                    if (out.size() > MAX_BYTES) { call.reject("That file is too big to be a backup."); return; }
                }
            }
            JSObject r = new JSObject();
            r.put("text", out.toString("UTF-8"));
            r.put("name", name == null ? "" : name);
            call.resolve(r);
        } catch (Throwable t) {
            call.reject("Could not read that file: " + t.getMessage());
        }
    }
}
