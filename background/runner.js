// ══════════════════════════════════════════════════════════════
// Background Runner — periodic sync while the app is fully closed
// ══════════════════════════════════════════════════════════════
// This file runs in a completely isolated JS sandbox managed by Android's
// WorkManager (via @capacitor/background-runner). It has NO access to the
// main app's WebView, DOM, in-memory state, or the Firebase JS SDK loaded
// there. It only has: fetch, CapacitorKV (a small shared key-value store),
// and a handful of Capacitor APIs like LocalNotifications/console.
//
// Flow each time Android wakes this task up (roughly every 60 minutes):
//   1. Read the staged uid + refreshToken + last-known payload from
//      CapacitorKV (written by app.js during normal use — see the
//      onAuthStateChanged and fbPushFull edits in app.js).
//   2. Exchange the refresh token for a fresh ID token (Firebase Auth
//      "secure token" REST endpoint — ID tokens expire hourly, so this
//      is required every run).
//   3. PATCH the same Firestore document the live app writes to
//      (users/{uid}/data/main), using the Firestore REST API.
//
// This does NOT replace the normal 3-second-debounced sync while the app
// is open — that keeps working exactly as before. This only covers the
// gap where the app has been fully closed for a long time and never had
// a chance to flush a final pending write.

const FIREBASE_API_KEY = "AIzaSyCvvXEdsJjXpTbITE2HuyYFnPZfZIkxVWA";
const FIREBASE_PROJECT_ID = "guru-kripahi-kevalam-108";

async function kvGet(key) {
  try {
    const r = await CapacitorKV.get({ key });
    return r && r.value != null ? r.value : null;
  } catch (_) {
    return null;
  }
}

async function kvSet(key, value) {
  try {
    await CapacitorKV.set({ key, value });
  } catch (_) {}
}

async function refreshIdToken(refreshToken) {
  const url = `https://securetoken.googleapis.com/v1/token?key=${FIREBASE_API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`,
  });
  if (!res.ok) throw new Error("Token refresh failed: " + res.status);
  const data = await res.json();
  return data.id_token;
}

// Converts a plain JS object into Firestore's REST "Value" wire format.
function toFirestoreFields(obj) {
  const fields = {};
  for (const [key, val] of Object.entries(obj)) {
    fields[key] = toFirestoreValue(val);
  }
  return fields;
}
function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === "object") {
    return { mapValue: { fields: toFirestoreFields(val) } };
  }
  return { stringValue: String(val) };
}

async function pushToFirestore(uid, idToken, payloadObj) {
  const url =
    `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}` +
    `/databases/(default)/documents/users/${uid}/data/main`;

  // updateMask.fieldPaths tells Firestore to merge these fields rather
  // than overwrite the whole document, matching the live app's .set()
  // semantics closely enough for a periodic fallback sync.
  const fieldPaths = Object.keys(payloadObj)
    .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join("&");

  const res = await fetch(`${url}?${fieldPaths}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${idToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fields: toFirestoreFields(payloadObj) }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Firestore push failed: ${res.status} ${text}`);
  }
}

// This sandbox has no Firebase SDK, so HTTPS Callable functions are invoked
// by hand, following Firebase's callable wire protocol directly: POST
// {"data": ...} with the user's ID token as a Bearer token, expect back
// either {"result": ...} or {"error": {...}}.
const FIREBASE_FUNCTIONS_REGION = "us-central1";
async function callCloudFunction(name, idToken, data) {
  const url = `https://${FIREBASE_FUNCTIONS_REGION}-${FIREBASE_PROJECT_ID}.cloudfunctions.net/${name}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ data }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) {
    throw new Error(`${name} failed: ${res.status} ${JSON.stringify(body.error || body)}`);
  }
  return body.result;
}

// Admin stamps stored in the user's cloud doc: force = full restore, edit = single edits (0 if none / doc missing).
async function readCloudAdminStamps(uid, idToken) {
  const url =
    `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}` +
    `/databases/(default)/documents/users/${uid}/data/main?mask.fieldPaths=devForceRestoreAt&mask.fieldPaths=devEditAt`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${idToken}` } });
  if (res.status === 404) return { force: 0, edit: 0 };
  if (!res.ok) throw new Error(`admin stamp read failed: ${res.status}`);
  const j = await res.json().catch(() => ({}));
  const f = (j && j.fields) || {};
  const num = (v) => (v ? Number(v.integerValue || v.doubleValue || 0) : 0);
  return { force: num(f.devForceRestoreAt), edit: num(f.devEditAt) };
}
// Is the cloud stamp newer than the one this phone's app last applied (stored by the app in KV)?
// Never stored yet (first run after the update): only a stamp from the last 30 minutes counts as new.
async function stampIsNew(cloud, key) {
  if (!cloud) return false;
  const raw = await kvGet(key);
  if (!raw) {
    if (cloud > Date.now() - 30 * 60 * 1000) return true;
    await kvSet(key, String(cloud));
    return false;
  }
  return cloud > Number(raw);
}

addEventListener("periodicSync", async (resolve, reject) => {
  try {
    const uid = await kvGet("bgsync_uid");
    const refreshToken = await kvGet("bgsync_refresh_token");
    const payloadStr = await kvGet("bgsync_payload");

    if (!uid || !refreshToken || !payloadStr) {
      // Nothing staged yet (e.g. user never opened the app after installing,
      // or is signed out) — nothing to do this cycle.
      resolve();
      return;
    }

    // Only push when the app marked real, unconfirmed changes. After a confirmed sync the marker is empty,
    // and re-pushing the old staged snapshot would silently overwrite anything changed in the cloud since
    // (for example an admin edit).
    const pendingSince = await kvGet("bgsync_pending_since");
    if (!pendingSince) { resolve(); return; }

    const payload = JSON.parse(payloadStr);
    const idToken = await refreshIdToken(refreshToken);

    // An admin changed this account after this phone last looked. If the check itself fails, push nothing
    // this cycle (the next one tries again).
    const stamps = await readCloudAdminStamps(uid, idToken);
    if (await stampIsNew(stamps.force, "bgsync_admin_stamp")) {
      // full restore: this phone's staged data is obsolete — drop it and the unsynced marker
      await kvSet("bgsync_payload", "");
      await kvSet("bgsync_pending_since", "");
      console.log("Background sync: admin restored this account — staged snapshot dropped");
      resolve();
      return;
    }
    if (await stampIsNew(stamps.edit, "bgsync_edit_stamp")) {
      // admin edit: pushing the old snapshot would overwrite it. Drop only the snapshot — this phone's own data and
      // unsynced marker stay, so the app merges them with the edit the next time it opens.
      await kvSet("bgsync_payload", "");
      console.log("Background sync: admin edited this account — staged snapshot dropped");
      resolve();
      return;
    }

    try {
      await pushToFirestore(uid, idToken, payload);
    } catch (firstErr) {
      console.warn("Background sync: first attempt failed, retrying once:", firstErr && firstErr.message ? firstErr.message : firstErr);
      await new Promise((r) => setTimeout(r, 3000));
      await pushToFirestore(uid, idToken, payload);
    }

    console.log("Background sync: pushed staged data for", uid);
    // Clear the marker shared with the live app — its next cloud
    // hydration checks this (in addition to its own localStorage marker)
    // so it doesn't fire a redundant duplicate push for data the
    // Background Runner already got safely into Firestore.
    await kvSet("bgsync_pending_since", "");


    resolve();
  } catch (e) {
    console.error("Background sync failed:", e && e.message ? e.message : e);
    // Resolve rather than reject even on failure — a failed cycle should
    // not cause Android to abandon future scheduled runs.
    resolve();
  }
});
