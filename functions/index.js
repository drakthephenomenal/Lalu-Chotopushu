const functions = require("firebase-functions");
const admin = require("firebase-admin");
const fetch = require("node-fetch");

admin.initializeApp();

const { defineString, defineSecret } = require("firebase-functions/params");

// Set at deploy time — Firebase will prompt for these interactively the
// first time, since functions.config() (the old way) is no longer
// returning values for this project.
//   ZOHO_CLIENT_ID      — from https://api-console.zoho.com
//   ZOHO_CLIENT_SECRET  — from https://api-console.zoho.com (kept in Secret Manager)
//   ZOHO_REDIRECT_URI   — must match, character-for-character, both:
//     1. ZOHO_NATIVE_CONFIG.redirectUri in app.js (native sign-in flow)
//     2. The Authorized Redirect URI registered for this client in
//        Zoho's API Console
//   Typically: app.vercel.radharadharadha.capacitor://oauthredirect
const ZOHO_CLIENT_ID = defineString("ZOHO_CLIENT_ID");
const ZOHO_CLIENT_SECRET = defineSecret("ZOHO_CLIENT_SECRET");
const ZOHO_REDIRECT_URI = defineString("ZOHO_REDIRECT_URI");

// Called by app.js (_zohoNativeSignIn) with the authorization `code` Zoho
// redirected back with. Exchanges it server-side (client secret never
// leaves this function), looks up/creates a matching Firebase Auth user,
// and returns a Firebase custom token the app signs in with.
exports.zohoTokenExchange = functions
  .runWith({ secrets: [ZOHO_CLIENT_SECRET] })
  .https.onRequest(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") {
    res.set("Access-Control-Allow-Methods", "GET, POST");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).send("");
  }

  const code = req.method === "GET" ? req.query.code : (req.body || {}).code;
  if (!code) {
    return res.status(400).json({ error: "Missing 'code' parameter" });
  }

  try {
    // 1. Exchange the authorization code for a Zoho access token
    const params = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: ZOHO_CLIENT_ID.value(),
      client_secret: ZOHO_CLIENT_SECRET.value(),
      redirect_uri: ZOHO_REDIRECT_URI.value(),
      code,
    });

    const tokenResp = await fetch("https://accounts.zoho.com/oauth/v2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });
    const tokenData = await tokenResp.json();

    if (!tokenResp.ok || tokenData.error || !tokenData.access_token) {
      console.error("Zoho token exchange failed:", tokenData);
      return res.status(400).json({ error: "Zoho token exchange failed", details: tokenData });
    }

    // 2. Work out who the Zoho user is: prefer the id_token claims, fall back to the userinfo endpoint
    let info = null;
    if (tokenData.id_token) {
      try {
        const claims = JSON.parse(Buffer.from(tokenData.id_token.split(".")[1], "base64").toString("utf8"));
        if (claims && claims.email) {
          info = {
            Email: claims.email,
            ZUID: claims.zuid || claims.sub,
            First_Name: claims.first_name || claims.given_name,
            Last_Name: claims.last_name || claims.family_name,
          };
        }
      } catch (_jwtErr) {}
    }
    if (!info) {
      const userInfoResp = await fetch("https://accounts.zoho.com/oauth/user/info", {
        headers: { Authorization: "Zoho-oauthtoken " + tokenData.access_token },
      });
      const userInfo = await userInfoResp.json();
      if (userInfo && userInfo.Email) info = userInfo;
      else {
        console.error("Zoho user info fetch failed:", userInfo, "token keys:", Object.keys(tokenData));
        return res.status(400).json({ error: "Could not fetch Zoho user profile", details: userInfo || tokenData });
      }
    }

    // 3. Reuse the Firebase user that already has this email (e.g. the PWA's Zoho user), else create one
    let uid;
    try {
      uid = (await admin.auth().getUserByEmail(info.Email)).uid;
    } catch (_noEmailUser) {
      uid = "zoho:" + (info.ZUID || info.Email);
      try {
        await admin.auth().getUser(uid);
      } catch (_notFound) {
        await admin.auth().createUser({
          uid,
          email: info.Email,
          displayName: [info.First_Name, info.Last_Name].filter(Boolean).join(" ") || undefined,
        });
      }
    }

    // 4. Mint the custom token the app will sign in with
    const customToken = await admin.auth().createCustomToken(uid, { provider: "zoho" });
    return res.status(200).json({ customToken });
  } catch (e) {
    console.error("zohoTokenExchange error:", e);
    return res.status(500).json({ error: "Internal error", details: String(e) });
  }
});

// ═══════════════════════════════════════════════════════
// GOOGLE DRIVE — Daily backup (like WhatsApp's Drive chat backup)
// ═══════════════════════════════════════════════════════
// IMPORTANT: DRIVE_CLIENT_ID/SECRET must be the "Web client (Auto created
// by Google Service)" OAuth client — the one embedded in google-services.json
// as the client_type: 3 entry. That's the client Android's native Google
// Sign-In actually uses to mint serverAuthCode, so it's the only one whose
// client_id/secret pair can redeem it. A separately-created Web OAuth
// client (e.g. one you make by hand in Cloud Console for this purpose)
// will NOT match and the token exchange will fail with "invalid_client".
// Find the correct one in Google Cloud Console > APIs & Services >
// Credentials (or Google Auth Platform > Clients) — it won't have a
// custom name unless you've renamed it, and its ID matches the
// "other_platform_oauth_client" entry under your Android app's
// oauth_client list in google-services.json.
// Set these with:
//   firebase functions:secrets:set DRIVE_CLIENT_SECRET
// and DRIVE_CLIENT_ID in the functions/.env.<project-id> file (plain
// string, not sensitive).
// Unlike functions.config() (deprecated, being shut down — see the Zoho
// section above for the full explanation), these params are resolved
// safely at deploy/runtime — no risk of the deploy-time crash we hit with
// the old approach. DRIVE_CLIENT_SECRET is a real Secret Manager secret
// (encrypted at rest); DRIVE_CLIENT_ID is a plain string param since
// client IDs aren't sensitive. Both prompt interactively on first deploy
// if not already set — no separate "config:set" command needed.
const DRIVE_CLIENT_ID = defineString("DRIVE_CLIENT_ID");
const DRIVE_CLIENT_SECRET = defineSecret("DRIVE_CLIENT_SECRET");
const DRIVE_BACKUP_FILENAME = "radha-naam-jap-backup.json";

// Called once by app.js right after Google sign-in, if the sign-in result
// included a serverAuthCode (only present when the drive.file scope was
// requested). Exchanges it for a refresh token — this exchange MUST happen
// server-side, since it requires the client secret, which must never ship
// in the app. The refresh token is stored in driveBackupTokens/{uid},
// locked to Admin-SDK-only access by firestore.rules.
exports.driveTokenExchange = functions
  .runWith({ secrets: [DRIVE_CLIENT_SECRET] })
  .https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Must be signed in.");
  }
  const serverAuthCode = (data && data.serverAuthCode || "").trim();
  if (!serverAuthCode) {
    throw new functions.https.HttpsError("invalid-argument", "Missing serverAuthCode.");
  }

  const params = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: DRIVE_CLIENT_ID.value(),
    client_secret: DRIVE_CLIENT_SECRET.value(),
    code: serverAuthCode,
    redirect_uri: (data && data.redirectUri === "postmessage") ? "postmessage" : "", // "" = native flow; "postmessage" = web (Google Identity Services popup) flow
  });

  const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  const tokenData = await tokenResp.json();

  if (!tokenResp.ok || !tokenData.refresh_token) {
    console.error("driveTokenExchange failed:", tokenData);
    // Not always an error — Google only returns a refresh_token on the
    // FIRST consent for this scope+account+client combo. If the user
    // already granted this before, there may be nothing new to store,
    // and any previously stored refresh token is still valid and unaffected.
    return { stored: false, reason: tokenData.error || "no_refresh_token", detail: tokenData.error_description || "" };
  }

  await admin.firestore().collection("driveBackupTokens").doc(context.auth.uid).set(
    {
      refreshToken: tokenData.refresh_token,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  return { stored: true };
});


// Lets the app ask "has this account already granted Drive access?" — answers from the
// stored refresh token, so a fresh install / new device never has to ask again.
exports.driveStatus = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Must be signed in.");
  }
  const doc = await admin.firestore().collection("driveBackupTokens").doc(context.auth.uid).get();
  return { authorized: !!(doc.exists && doc.data() && doc.data().refreshToken) };
});

// Called by app.js (manual "Backup Now" button) or by background/runner.js
// (daily auto-backup, if the user opted in) with the backup JSON already
// built. Refreshes a Drive-scoped access token from the stored refresh
// token, then creates a NEW file in the user's own Drive every time —
// manual backups and daily auto-backups both keep their own dated file
// rather than overwriting a single rolling one, so nothing is ever
// silently lost. At real-world file sizes here (tens of KB, a couple
// dozen users) this costs negligible Drive storage even accumulated over
// years.
exports.driveBackupUpload = functions
  .runWith({ secrets: [DRIVE_CLIENT_SECRET] })
  .https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Must be signed in.");
  }
  const backupJson = data && data.backupJson;
  if (!backupJson || typeof backupJson !== "string") {
    throw new functions.https.HttpsError("invalid-argument", "Missing backupJson.");
  }
  // Caller supplies the filename (so it can reflect the user's local time,
  // not the server's) — sanitized here so it can't be used for path
  // tricks or weird characters. Falls back to a server-generated name if
  // the caller didn't provide one.
  let filename = (data && data.filename || "").toString().replace(/[\/\\:*?"<>|]/g, "-").slice(0, 200);
  if (!filename) {
    filename = `${DRIVE_BACKUP_FILENAME.replace(/\.json$/, "")}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  }

  const uid = context.auth.uid;
  const tokenDocRef = admin.firestore().collection("driveBackupTokens").doc(uid);
  const tokenDoc = await tokenDocRef.get();
  if (!tokenDoc.exists || !tokenDoc.data().refreshToken) {
    return { success: false, reason: "not_authorized" };
  }

  // 1. Refresh a Drive-scoped access token (short-lived, ~1hr).
  const refreshParams = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: DRIVE_CLIENT_ID.value(),
    client_secret: DRIVE_CLIENT_SECRET.value(),
    refresh_token: tokenDoc.data().refreshToken,
  });
  const refreshResp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: refreshParams.toString(),
  });
  const refreshData = await refreshResp.json();
  if (!refreshResp.ok || !refreshData.access_token) {
    console.error("driveBackupUpload: token refresh failed:", refreshData);
    return { success: false, reason: "refresh_failed", details: refreshData };
  }
  const accessToken = refreshData.access_token;

  // 2. Find-or-create the "Radha Jap BackUp" folder, so every backup lands
  // in one place instead of loose in Drive's root. The folder ID is cached
  // on the user's token doc after the first backup, so later backups skip
  // the search and go straight to a known folder — this only re-checks if
  // that cached folder was itself deleted or trashed by the user.
  const DRIVE_BACKUP_FOLDER_NAME = "Radha Jap BackUp";
  let folderId = tokenDoc.data().driveFolderId || null;

  if (folderId) {
    // Confirm the cached folder still exists and isn't trashed.
    const checkResp = await fetch(
      `https://www.googleapis.com/drive/v3/files/${folderId}?fields=id,trashed`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (!checkResp.ok) {
      folderId = null;
    } else {
      const checkData = await checkResp.json();
      if (checkData.trashed) folderId = null;
    }
  }

  if (!folderId) {
    // Search for an existing folder with this name (drive.file scope only
    // ever shows folders/files this app itself created, so any match here
    // is safely one of ours from a previous session).
    const searchParams = new URLSearchParams({
      q: `name = '${DRIVE_BACKUP_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
      fields: "files(id,name)",
      spaces: "drive",
    });
    const searchResp = await fetch(
      `https://www.googleapis.com/drive/v3/files?${searchParams.toString()}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    const searchData = await searchResp.json();
    if (searchResp.ok && searchData.files && searchData.files.length > 0) {
      folderId = searchData.files[0].id;
    } else {
      // Not found — create it.
      const folderCreateResp = await fetch("https://www.googleapis.com/drive/v3/files", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: DRIVE_BACKUP_FOLDER_NAME,
          mimeType: "application/vnd.google-apps.folder",
        }),
      });
      const folderCreateData = await folderCreateResp.json();
      if (!folderCreateResp.ok || !folderCreateData.id) {
        console.error("driveBackupUpload: folder create failed:", folderCreateData);
        return { success: false, reason: "folder_create_failed", details: folderCreateData };
      }
      folderId = folderCreateData.id;
    }
    await tokenDocRef.set({ driveFolderId: folderId }, { merge: true });
  }

  // 2a. Optional sub-folder inside "Radha Jap BackUp": the automatic backups pass
  // "Session Backup" or "Daily Backup"; the manual button passes "Manually Uploaded Backup". Only these three names are accepted. Sub-folder IDs are
  // cached on the token doc (driveSubfolderIds) and re-checked/re-created if the user deleted them.
  let parentId = folderId;
  const wantedSub = data && data.subfolder;
  if (wantedSub === "Session Backup" || wantedSub === "Daily Backup" || wantedSub === "Manually Uploaded Backup") {
    const cache = (tokenDoc.data().driveSubfolderIds || {});
    let subId = cache[wantedSub] && cache[wantedSub].parent === folderId ? cache[wantedSub].id : null;
    if (subId) {
      const chk = await fetch(`https://www.googleapis.com/drive/v3/files/${subId}?fields=id,trashed`,
        { headers: { Authorization: `Bearer ${accessToken}` } });
      if (!chk.ok) subId = null;
      else { const cd = await chk.json(); if (cd.trashed) subId = null; }
    }
    if (!subId) {
      const sp = new URLSearchParams({
        q: `name = '${wantedSub}' and mimeType = 'application/vnd.google-apps.folder' and '${folderId}' in parents and trashed = false`,
        fields: "files(id,name)",
        spaces: "drive",
      });
      const sr = await fetch(`https://www.googleapis.com/drive/v3/files?${sp.toString()}`,
        { headers: { Authorization: `Bearer ${accessToken}` } });
      const sd = await sr.json();
      if (sr.ok && sd.files && sd.files.length > 0) {
        subId = sd.files[0].id;
      } else {
        const cr = await fetch("https://www.googleapis.com/drive/v3/files", {
          method: "POST",
          headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
          body: JSON.stringify({ name: wantedSub, mimeType: "application/vnd.google-apps.folder", parents: [folderId] }),
        });
        const cdata = await cr.json();
        if (!cr.ok || !cdata.id) {
          console.error("driveBackupUpload: sub-folder create failed:", cdata);
          return { success: false, reason: "folder_create_failed", details: cdata };
        }
        subId = cdata.id;
      }
      await tokenDocRef.set({ driveSubfolderIds: { [wantedSub]: { id: subId, parent: folderId } } }, { merge: true });
    }
    parentId = subId;
  }

  // 2b. Optional overwrite (used by the automatic backups): if a file with this exact
  // name already exists in the backup folder, replace its content instead of creating a
  // duplicate — so "Jap_AutoLatest.json" stays ONE file and a day's retries don't pile up.
  if (data && data.overwrite === true) {
    const safeName = filename.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
    const findParams = new URLSearchParams({
      q: `name = '${safeName}' and '${parentId}' in parents and trashed = false`,
      fields: "files(id,name)",
      spaces: "drive",
    });
    const findResp = await fetch(`https://www.googleapis.com/drive/v3/files?${findParams.toString()}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const findData = await findResp.json();
    if (findResp.ok && findData.files && findData.files.length > 0) {
      const fileId = findData.files[0].id;
      const updResp = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: backupJson,
      });
      const updData = await updResp.json();
      if (updResp.ok && updData.id) {
        await tokenDocRef.set({ lastBackupAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
        return { success: true, fileId: updData.id, filename, mode: "updated" };
      }
      console.error("driveBackupUpload: update failed, creating a new file instead:", updData);
    }
  }

  // 3. Create the file inside that folder.
  const boundary = "radhajapbackupboundary";
  const metadata = JSON.stringify({ name: filename, mimeType: "application/json", parents: [parentId] });
  const multipartBody =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json\r\n\r\n${backupJson}\r\n` +
    `--${boundary}--`;

  const createResp = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body: multipartBody,
  });
  const createData = await createResp.json();
  if (!createResp.ok || !createData.id) {
    console.error("driveBackupUpload: create failed:", createData);
    return { success: false, reason: "create_failed", details: createData };
  }

  await tokenDocRef.set(
    { lastBackupAt: admin.firestore.FieldValue.serverTimestamp() },
    { merge: true },
  );
  return { success: true, fileId: createData.id, filename, mode: "created" };
});

// ── Backup List support ─────────────────────────────────────────────
// Shared by driveBackupList / driveBackupGet: turns the stored refresh token
// into a short-lived Drive access token. Returns { accessToken, tokenDoc } or
// { error: "<reason>" } (same reason strings driveBackupUpload uses).
async function _driveAccessTokenFor(uid) {
  const tokenDoc = await admin.firestore().collection("driveBackupTokens").doc(uid).get();
  if (!tokenDoc.exists || !tokenDoc.data().refreshToken) return { error: "not_authorized" };
  const refreshParams = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: DRIVE_CLIENT_ID.value(),
    client_secret: DRIVE_CLIENT_SECRET.value(),
    refresh_token: tokenDoc.data().refreshToken,
  });
  const refreshResp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: refreshParams.toString(),
  });
  const refreshData = await refreshResp.json();
  if (!refreshResp.ok || !refreshData.access_token) {
    console.error("_driveAccessTokenFor: token refresh failed:", refreshData);
    return { error: "refresh_failed" };
  }
  return { accessToken: refreshData.access_token, tokenDoc };
}

// Lists this account's backup files in Drive (newest first). The app's
// drive.file scope only ever shows files this app created, so only the
// user's own backups can appear here.
exports.driveBackupList = functions
  .runWith({ secrets: [DRIVE_CLIENT_SECRET] })
  .https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Must be signed in.");
  }
  const t = await _driveAccessTokenFor(context.auth.uid);
  if (t.error) return { success: false, reason: t.error };

  // Map sub-folder ids -> names so each row can say Daily / Session / Manual.
  const subNames = {};
  const cache = (t.tokenDoc.data().driveSubfolderIds || {});
  Object.keys(cache).forEach((name) => { if (cache[name] && cache[name].id) subNames[cache[name].id] = name; });

  const params = new URLSearchParams({
    q: "trashed = false and mimeType = 'application/json'",   // every json the app created, whatever it was renamed to
    fields: "files(id,name,size,createdTime,modifiedTime,parents)",
    orderBy: "modifiedTime desc",
    pageSize: "200",
    spaces: "drive",
  });
  const resp = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${t.accessToken}` },
  });
  const body = await resp.json();
  if (!resp.ok) {
    console.error("driveBackupList failed:", body);
    return { success: false, reason: "list_failed" };
  }
  const files = (body.files || []).map((f) => ({
    id: f.id,
    name: f.name,
    size: +f.size || 0,
    modified: f.modifiedTime || f.createdTime || null,
    folder: (f.parents || []).map((pid) => subNames[pid]).filter(Boolean)[0] || "",
  }));
  return { success: true, files };
});

// Returns the text of ONE backup file (chosen from the list above).
exports.driveBackupGet = functions
  .runWith({ secrets: [DRIVE_CLIENT_SECRET] })
  .https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Must be signed in.");
  }
  const fileId = ((data && data.fileId) || "").toString();
  if (!/^[A-Za-z0-9_-]{10,100}$/.test(fileId)) {
    throw new functions.https.HttpsError("invalid-argument", "Bad fileId.");
  }
  const t = await _driveAccessTokenFor(context.auth.uid);
  if (t.error) return { success: false, reason: t.error };
  const auth = { Authorization: `Bearer ${t.accessToken}` };

  const metaResp = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?fields=id,name,size,trashed,mimeType`, { headers: auth });
  if (!metaResp.ok) return { success: false, reason: "not_found" };
  const meta = await metaResp.json();
  if (meta.trashed || (meta.mimeType !== "application/json" && !/\.json$/i.test(meta.name || ""))) {
    return { success: false, reason: "not_a_backup" };
  }
  if ((+meta.size || 0) > 8 * 1024 * 1024) return { success: false, reason: "too_large" };

  const fileResp = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, { headers: auth });
  if (!fileResp.ok) return { success: false, reason: "download_failed" };
  const text = await fileResp.text();
  return { success: true, name: meta.name, json: text };
});

// Same developer allow-list as firestore.rules' isDeveloper() — keep both
// in sync manually, Cloud Functions can't read the rules file at runtime.
const DEV_EMAILS = [
  "drakthephenomenal@gmail.com",
  "akthephenomenal@zohomail.com",
  "drakthephenomenal@proton.me",
  "anupkumarpaulshuvo@gmail.com",
  "radhanamejapcounter@gmail.com",
  "drakthephenomenal@icloud.com",
  "radhanaamsudharasam108@gmail.com",
];

// Called by app.js (window.sendDevBroadcast, in the Developer Settings
// panel). Reads every user's stored fcmToken (written by lcRegisterPush()
// in app.js, at users/{uid}/data/main.fcmToken) and pushes the same
// notification to all of them via FCM. Any tokens FCM reports as
// unregistered/invalid are cleaned up so future broadcasts don't keep
// retrying them.
exports.sendBroadcastNotification = functions.https.onCall(async (data, context) => {
  const email = (context.auth && context.auth.token && context.auth.token.email || "").toLowerCase();
  if (!context.auth || !DEV_EMAILS.map((e) => e.toLowerCase()).includes(email)) {
    throw new functions.https.HttpsError("permission-denied", "Developer access only.");
  }

  const title = (data && data.title || "").trim();
  const body = (data && data.body || "").trim();
  if (!title || !body) {
    throw new functions.https.HttpsError("invalid-argument", "title and body are required.");
  }

  // The server KEEPS every push: written first, so even a phone that was offline / swiped the
  // notification away can still pick it up in the app's 🔔 list (pushLog, read by app.js on open).
  const logRef = admin.firestore().collection("pushLog").doc();
  const pid = logRef.id;
  await logRef.set({ title, body, ts: Date.now(), createdAt: admin.firestore.FieldValue.serverTimestamp(), kind: "broadcast", by: email });

  // users/{uid}/data/main — collectionGroup query across every user's
  // "data" subcollection, filtered down to just the "main" doc.
  // .select() downloads ONLY the token fields (each main doc also holds the
  // person's whole jap history, which made this slow and memory-hungry).
  const snap = await admin.firestore().collectionGroup("data").select("fcmToken", "fcmTokens", "pushTopic").get();
  const owners = new Map();   // token -> [docRef, ...] (so dead tokens can be removed)
  snap.forEach((doc) => {
    if (doc.id !== "main") return;
    // Phones that joined the "all" topic are reached by the topic send below.
    if (doc.get("pushTopic") === "all") return;
    const list = [];
    const one = doc.get("fcmToken");
    const many = doc.get("fcmTokens");
    if (one) list.push(one);
    if (Array.isArray(many)) many.forEach((t) => { if (t) list.push(t); });
    list.forEach((t) => {
      if (!owners.has(t)) owners.set(t, []);
      owners.get(t).push(doc.ref);
    });
  });
  const tokens = Array.from(owners.keys());

  // 1) EVERY phone with the installed app that joined the "all" topic —
  //    signed in or not, no 500-device limit, no token bookkeeping.
  let topicOk = false;
  try {
    await admin.messaging().send({
      topic: "all",
      notification: { title, body },
      android: { priority: "high", notification: { icon: "ic_notify_color", channelId: "rjap_reminders_v2", sound: "reminder_tone", tag: pid } },
      data: { pid, kind: "push" },
    });
    topicOk = true;
  } catch (e) {
    console.error("topic send failed:", e);
  }

  // 2) Older app versions / browser users that only have a saved token.
  if (tokens.length === 0) {
    return { sent: 0, failed: 0, topic: topicOk, kept: true };
  }

  // FCM accepts at most 500 tokens per call — send in batches.
  let sent = 0, failed = 0;
  const cleanup = [];
  for (let start = 0; start < tokens.length; start += 500) {
    const batch = tokens.slice(start, start + 500);
    const res = await admin.messaging().sendEachForMulticast({
      tokens: batch,
      notification: { title, body },
      android: { priority: "high", notification: { icon: "ic_notify_color", channelId: "rjap_reminders_v2", sound: "reminder_tone", tag: pid } },
      data: { pid, kind: "push" },
    });
    sent += res.successCount;
    failed += res.failureCount;
    // Prune tokens FCM says are dead so they don't accumulate forever.
    res.responses.forEach((r, i) => {
      if (!r.success && r.error && (
        r.error.code === "messaging/registration-token-not-registered" ||
        r.error.code === "messaging/invalid-registration-token"
      )) {
        const dead = batch[i];
        (owners.get(dead) || []).forEach((ref) => {
          cleanup.push(ref.set({
            fcmToken: admin.firestore.FieldValue.delete(),
            fcmTokens: admin.firestore.FieldValue.arrayRemove(dead),
          }, { merge: true }));
        });
      }
    });
  }
  if (cleanup.length) await Promise.all(cleanup);

  return { sent, failed, topic: topicOk, kept: true };
});

// ============================================================
// Developer-only: push a notification to ONE user (all of that user's
// saved devices). Called from the Family Board admin menu.
// ============================================================
exports.sendUserNotification = functions.https.onCall(async (data, context) => {
  const email = (context.auth && context.auth.token && context.auth.token.email || "").toLowerCase();
  if (!context.auth || !DEV_EMAILS.map((e) => e.toLowerCase()).includes(email)) {
    throw new functions.https.HttpsError("permission-denied", "Developer access only.");
  }
  const uid = (data && data.uid || "").trim();
  const title = (data && data.title || "").trim();
  const body = (data && data.body || "").trim();
  if (!uid || !title || !body) {
    throw new functions.https.HttpsError("invalid-argument", "uid, title and body are required.");
  }

  // Kept on the server for this person (users/{uid}/pushInbox) — the app lists it in 🔔 even if the push was missed.
  const inboxRef = admin.firestore().collection("users").doc(uid).collection("pushInbox").doc();
  const pid = inboxRef.id;
  await inboxRef.set({ title, body, ts: Date.now(), createdAt: admin.firestore.FieldValue.serverTimestamp(), kind: "user", by: email });

  const ref = admin.firestore().collection("users").doc(uid).collection("data").doc("main");
  const doc = await ref.get();
  if (!doc.exists) return { sent: 0, failed: 0, kept: true };
  const tokens = new Set();
  const one = doc.get("fcmToken");
  const many = doc.get("fcmTokens");
  if (one) tokens.add(one);
  if (Array.isArray(many)) many.forEach((t) => { if (t) tokens.add(t); });
  const list = Array.from(tokens);
  if (!list.length) return { sent: 0, failed: 0, kept: true };

  const res = await admin.messaging().sendEachForMulticast({
    tokens: list,
    notification: { title, body },
    android: { priority: "high", notification: { icon: "ic_notify_color", channelId: "rjap_reminders_v2", sound: "reminder_tone", tag: pid } },
      data: { pid, kind: "push" },
  });
  // Drop tokens FCM says are dead.
  const cleanup = [];
  res.responses.forEach((r, i) => {
    if (!r.success && r.error && (
      r.error.code === "messaging/registration-token-not-registered" ||
      r.error.code === "messaging/invalid-registration-token"
    )) {
      cleanup.push(ref.set({
        fcmTokens: admin.firestore.FieldValue.arrayRemove(list[i]),
      }, { merge: true }));
    }
  });
  if (cleanup.length) await Promise.all(cleanup);
  return { sent: res.successCount, failed: res.failureCount, kept: true };
});

// ============================================================
// Developer-only: permanently delete a user account.
// Called by app.js (window.devDeleteUser, in the Developer Settings
// panel's "Delete User Account" flow). Removes the user from every
// place they exist:
//   - Firebase Auth (admin.auth().deleteUser)
//   - users/{uid} + all subcollections (recursiveDelete)
//   - leaderboard/{uid}
//   - presence/{uid}
//   - feedbacks/{uid}
//   - driveBackupTokens/{uid}
// This is irreversible. The client is required to have the target
// user re-type the UID as a confirmation string before calling this,
// but that's a UX safeguard only — the real authorization check is
// the developer-email allow-list below, same as sendBroadcastNotification.
exports.deleteUserAccount = functions.https.onCall(async (data, context) => {
  const email = (context.auth && context.auth.token && context.auth.token.email || "").toLowerCase();
  if (!context.auth || !DEV_EMAILS.map((e) => e.toLowerCase()).includes(email)) {
    throw new functions.https.HttpsError("permission-denied", "Developer access only.");
  }

  const uid = (data && data.uid || "").trim();
  if (!uid) {
    throw new functions.https.HttpsError("invalid-argument", "uid is required.");
  }

  // Refuse to let a developer delete another developer account (including
  // their own) through this tool — guards against a mis-clicked row in the
  // picker locking everyone out. Developer accounts must be removed by
  // editing DEV_EMAILS / firestore.rules directly, not through this path.
  try {
    const targetRecord = await admin.auth().getUser(uid);
    const targetEmail = (targetRecord.email || "").toLowerCase();
    if (DEV_EMAILS.map((e) => e.toLowerCase()).includes(targetEmail)) {
      throw new functions.https.HttpsError("permission-denied", "Refusing to delete a developer account.");
    }
  } catch (e) {
    if (e instanceof functions.https.HttpsError) throw e;
    // getUser throws auth/user-not-found if they're already gone from Auth
    // (e.g. deleted previously, or a Firestore-only ghost row) — that's
    // fine, just means we skip the Auth-delete step below and still clean
    // up any leftover Firestore data for that uid.
  }

  const db = admin.firestore();
  const results = { uid, auth: "skipped", firestore: {} };

  // 1. Firestore — users/{uid} and every subcollection under it.
  try {
    await db.recursiveDelete(db.collection("users").doc(uid));
    results.firestore.users = "deleted";
  } catch (e) {
    results.firestore.users = "error: " + e.message;
  }

  // 2. Sibling uid-keyed collections.
  const siblingCollections = ["leaderboard", "presence", "feedbacks", "driveBackupTokens"];
  for (const col of siblingCollections) {
    try {
      await db.collection(col).doc(uid).delete();
      results.firestore[col] = "deleted";
    } catch (e) {
      results.firestore[col] = "error: " + e.message;
    }
  }

  // 3. Firebase Auth account itself — last, so a failure above still
  // leaves the account reachable/retriable rather than orphaning data
  // under a uid nobody can look up anymore.
  try {
    await admin.auth().deleteUser(uid);
    results.auth = "deleted";
  } catch (e) {
    results.auth = e.code === "auth/user-not-found" ? "already-absent" : "error: " + e.message;
  }

  return results;
});


// ============================================================
// Self-service account deletion (required by Google Play).
// Any signed-in user can delete THEIR OWN account + data. Unlike the
// developer-only deleteUserAccount above, the uid always comes from the
// verified auth token — never from client input.
// ============================================================
exports.deleteMyAccount = functions
  .runWith({ timeoutSeconds: 120, memory: "512MB" })
  .https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Please sign in.");
  }
  const uid = context.auth.uid;
  const db = admin.firestore();
  const failed = []; // names of steps that failed (all steps are attempted, so a retry is safe)
  const step = async (name, fn) => {
    try { await fn(); }
    catch (e) {
      console.error("deleteMyAccount step failed:", name, uid, e && (e.stack || e.message || e));
      failed.push(name + ": " + ((e && (e.code || e.message)) || "error"));
    }
  };

  // Best-effort: revoke the stored Google Drive refresh token so access is really removed.
  await step("revoke-drive-token", async () => {
    const tdoc = await db.collection("driveBackupTokens").doc(uid).get();
    const rt = tdoc.exists && tdoc.data() && tdoc.data().refreshToken;
    if (rt) {
      await fetch("https://oauth2.googleapis.com/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "token=" + encodeURIComponent(rt),
      });
    }
  });
  failed.length = 0; // a failed token revoke must never block deletion

  // Sign-in bookkeeping tied to this person (hashed email code record, password-attempt counter).
  try {
    const _h = (x) => require("crypto").createHash("sha256").update(String(x)).digest("hex");
    const _rec = await admin.auth().getUser(uid);
    if (_rec && _rec.email) await db.collection("emailOtps").doc(_h(_rec.email.toLowerCase())).delete();
    await db.collection("pwAttempts").doc(_h(uid)).delete();
  } catch (_e) { console.warn("deleteMyAccount auth-records:", _e && _e.message); }

  // Firestore data (admin SDK bypasses the client rules that forbid leaderboard deletes).
  await step("users", async () => {
    // Delete subcollections explicitly, then the user doc — works on any admin SDK version.
    const userRef = db.collection("users").doc(uid);
    const subs = await userRef.listCollections();
    for (const sub of subs) {
      const snap = await sub.get();
      for (let i = 0; i < snap.docs.length; i += 400) {
        const batch = db.batch();
        snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
    }
    await userRef.delete();
  });
  for (const col of ["leaderboard", "presence", "driveBackupTokens"]) {
    await step(col, () => db.collection(col).doc(uid).delete());
  }
  await step("feedbacks", async () => {
    const fRef = db.collection("feedbacks").doc(uid);
    const msgs = await fRef.collection("messages").get();
    for (let i = 0; i < msgs.docs.length; i += 400) {
      const batch = db.batch();
      msgs.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    await fRef.delete();
  });

  // Auth account last. If any data step failed, report it (user can retry safely).
  if (failed.length) {
    throw new functions.https.HttpsError("internal", "Could not remove: " + failed.join("; "));
  }
  try {
    await admin.auth().deleteUser(uid);
  } catch (e) {
    if (!(e && e.code === "auth/user-not-found")) {
      console.error("deleteMyAccount auth delete failed:", uid, e && (e.stack || e.message || e));
      throw new functions.https.HttpsError("internal", "Auth delete failed: " + ((e && (e.code || e.message)) || "error"));
    }
  }
  return { deleted: true };
});

// ============================================================
// Leaderboard sync — appended, does not touch anything above.
// Triggers on every write to users/{uid}/data/main and computes
// the leaderboard entry server-side. See project notes for why:
// removes the leaderboard-goes-stale bug where the client's
// separate pushLeaderboard() write could silently fail while
// main data kept syncing fine.
// Uses the SAME `admin`/`functions` already required and
// initialized above — does NOT call admin.initializeApp() again.
// ============================================================

function _lbSumHistory(hist) {
  return Object.values(hist || {}).reduce((a, b) => a + (b || 0), 0);
}

function _lbShiftDateKey(dateKey, delta) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + delta);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

exports.syncLeaderboardOnMainDataWrite = functions.firestore
  .document("users/{uid}/data/main")
  .onWrite(async (change, context) => {
    const uid = context.params.uid;
    const after = change.after;

    if (!after.exists) {
      await admin.firestore().collection("leaderboard").doc(uid).delete().catch(() => {});
      return null;
    }

    const data = after.data() || {};

    // NOTE: this used to delete the leaderboard doc entirely whenever
    // lbOptIn === false. That directly contradicted the rest of the system
    // (client pushLeaderboard() and the Firestore rules' stated intent:
    // "deletion is intentionally never allowed... a devotee's leaderboard
    // history is permanent once written") — and because this function runs
    // via the Admin SDK, it bypasses Firestore rules entirely, so it was
    // silently undoing that guarantee on every single tap/save an opted-out
    // user made. Now it always computes and writes the full payload; only
    // the optIn flag differs. The public, non-ghost leaderboard query still
    // filters to optIn:true, so opted-out devotees still correctly vanish
    // from the normal Family view — they just aren't erased anymore, so the
    // developer-only Ghost Leaderboard toggle keeps seeing real, current data.
    const optIn = data.lbOptIn !== false;

    const hist = data.history || {};
    // RV (Harivangshi) and KH (Haridashi) are separate sampradays with separate slots in main data.
    // Leaderboard keeps the legacy shape (historyRV = RV + KH per day) and ADDS the exact KH slot
    // (historyKH / timerHistoryKH / khSlots:2) so viewers can split them instead of merging.
    const _lbMergeMaps = (a, b) => {
      const out = Object.assign({}, a || {});
      Object.keys(b || {}).forEach((k) => { out[k] = (out[k] || 0) + (b[k] || 0); });
      return out;
    };
    const histKH = data.historyKH || {};
    const histRV = data.historyRV || {};   // RV only
    const histKV = data.historyKV || {};
    const histSS = data.historySS || {};
    const histHK = data.historyHK || {};
    const histRam = data.historyRam || {};
    const histSR = data.historySR || {};
    const histRM = data.historyRM || {};
    const histNR = data.historyNR || {};
    const histYg = data.historyYg || {};
    const histVl = data.historyVl || {};   // Sri Krishna Sharanam Mama (SKSM)
    const histKaam = data.historyKaam || {};
    const hist28 = data.h28 || {};
    // Kunj Vihari Sri Haridas reuses the RV counting slot; lbKH tells the leaderboard to show it separately.
    const lbKH = data.lbKH === true;

    const totalRadha = _lbSumHistory(hist);
    const totalRV = _lbSumHistory(histRV);
    const totalKH = _lbSumHistory(histKH);
    const totalKV = _lbSumHistory(histKV);
    const totalSS = _lbSumHistory(histSS);
    const totalHK = _lbSumHistory(histHK);
    const totalRam = _lbSumHistory(histRam);
    const totalSR = _lbSumHistory(histSR);
    const totalRM = _lbSumHistory(histRM);
    const totalNR = _lbSumHistory(histNR);
    const totalYg = _lbSumHistory(histYg);
    const totalVl = _lbSumHistory(histVl);
    const totalKaam = _lbSumHistory(histKaam);
    const total28 = _lbSumHistory(hist28);

    const totalJap = Math.max(
      0,
      totalRadha + totalRV + totalKH + totalKV + totalSS + totalHK + totalRam + totalSR + totalRM + totalNR + totalYg + totalVl + totalKaam + total28 -
        (data.nameJapDeduct || 0) -
        (data.nameJapDeductRV || 0) -
        (data.nameJapDeductKH || 0) -
        (data.nameJapDeductKV || 0) -
        (data.nameJapDeductSS || 0) -
        (data.nameJapDeductHK || 0) -
        (data.nameJapDeductRam || 0) -
        (data.nameJapDeductSR || 0) -
        (data.nameJapDeductRM || 0) -
        (data.nameJapDeductNR || 0) -
        (data.nameJapDeductYg || 0) -
        (data.nameJapDeductVl || 0) -
        (data.nameJapDeductKaam || 0) -
        (data.nameJapDeduct28 || 0)
    );

    let displayName = (data.lbDisplayName || "").trim();
    if (!displayName) {
      try {
        const userRecord = await admin.auth().getUser(uid);
        displayName = (
          userRecord.displayName ||
          (userRecord.email || "").split("@")[0] ||
          "Anonymous Devotee"
        ).slice(0, 60);
      } catch (_e) {
        displayName = "Anonymous Devotee";
      }
    }
    if (!displayName) displayName = "Anonymous Devotee";

    const liveTk = data.malaLogDate || "";

    let streak = 0;
    if (liveTk) {
      const allHist = {};
      const allKeys = new Set([
        ...Object.keys(hist),
        ...Object.keys(histRV),
        ...Object.keys(histKH),
        ...Object.keys(histKV),
        ...Object.keys(histSS),
        ...Object.keys(histHK),
        ...Object.keys(histRam),
        ...Object.keys(histSR),
        ...Object.keys(histRM),
        ...Object.keys(histNR),
        ...Object.keys(histYg),
        ...Object.keys(histVl),
        ...Object.keys(histKaam),
      ]);
      allKeys.forEach((k) => {
        allHist[k] =
          (hist[k] || 0) + (histRV[k] || 0) + (histKH[k] || 0) + (histKV[k] || 0) +
          (histSS[k] || 0) + (histHK[k] || 0) + (histRam[k] || 0) + (histSR[k] || 0) + (histRM[k] || 0) + (histNR[k] || 0) + (histYg[k] || 0) + (histVl[k] || 0) + (histKaam[k] || 0);
      });
      const target = data.dt || data.dtRV || data.dtKV || data.dtHK || 0;
      let key = liveTk;
      let guard = 0;
      while (guard < 3650) {
        const dayJap = allHist[key] || 0;
        if (dayJap <= 0 || (target > 0 && dayJap < target)) break;
        streak++;
        key = _lbShiftDateKey(key, -1);
        guard++;
      }
    }

    const todayBreakdown = {
      r: hist[liveTk] || 0,
      rv: histRV[liveTk] || 0,
      kh: histKH[liveTk] || 0,
      kv: histKV[liveTk] || 0,
      ss: histSS[liveTk] || 0,
      hk: histHK[liveTk] || 0,
      ram: histRam[liveTk] || 0,
      sr: histSR[liveTk] || 0,
      rm: histRM[liveTk] || 0,
      nr: histNR[liveTk] || 0,
      yg: histYg[liveTk] || 0,
      vl: histVl[liveTk] || 0,
      kaam: histKaam[liveTk] || 0,
      n28: hist28[liveTk] || 0,
      ra: (data.historyAudio || {})[liveTk] || 0,
      rva: ((data.audioHistM || {}).rv || {})[liveTk] || 0,
      kva: ((data.audioHistM || {}).kv || {})[liveTk] || 0,
      kaama: ((data.audioHistM || {}).kaam || {})[liveTk] || 0,
      n28a: (data.historyAudio28 || {})[liveTk] || 0,
    };
    const timerHist = data.timerHistory || {};
    const timerHistKH = data.timerHistoryKH || {};
    const timerHistRV = data.timerHistoryRV || {};   // RV only
    const timerHistKV = data.timerHistoryKV || {};
    const timerHistSS = data.timerHistorySS || {};
    const timerHistHK = data.timerHistoryHK || {};
    const timerHistRam = data.timerHistoryRam || {};
    const timerHistSR = data.timerHistorySR || {};
    const timerHistRM = data.timerHistoryRM || {};
    const timerHistNR = data.timerHistoryNR || {};
    const timerHistYg = data.timerHistoryYg || {};
    const timerHistVl = data.timerHistoryVl || {};
    const timerHistKaam = data.timerHistoryKaam || {};
    const timer28Hist = data.timer28History || {};
    const todayTimeBreakdown = {
      r: timerHist[liveTk] || 0,
      rv: timerHistRV[liveTk] || 0,
      kh: timerHistKH[liveTk] || 0,
      kv: timerHistKV[liveTk] || 0,
      ss: timerHistSS[liveTk] || 0,
      hk: timerHistHK[liveTk] || 0,
      ram: timerHistRam[liveTk] || 0,
      sr: timerHistSR[liveTk] || 0,
      rm: timerHistRM[liveTk] || 0,
      nr: timerHistNR[liveTk] || 0,
      yg: timerHistYg[liveTk] || 0,
      vl: timerHistVl[liveTk] || 0,
      kaam: timerHistKaam[liveTk] || 0,
      n28: timer28Hist[liveTk] || 0,
    };
    const todayJap =
      todayBreakdown.r + todayBreakdown.rv + todayBreakdown.kh + todayBreakdown.kv +
      todayBreakdown.ss + todayBreakdown.hk + todayBreakdown.ram + todayBreakdown.sr + todayBreakdown.rm + todayBreakdown.nr + todayBreakdown.yg + todayBreakdown.vl + todayBreakdown.kaam + todayBreakdown.n28;
    const todayTimerSeconds =
      todayTimeBreakdown.r + todayTimeBreakdown.rv + todayTimeBreakdown.kh + todayTimeBreakdown.kv +
      todayTimeBreakdown.ss + todayTimeBreakdown.hk + todayTimeBreakdown.ram + todayTimeBreakdown.sr + todayTimeBreakdown.rm + todayTimeBreakdown.nr + todayTimeBreakdown.yg + todayTimeBreakdown.vl + todayTimeBreakdown.kaam + todayTimeBreakdown.n28;

    const payload = {
      displayName,
      totalJap,
      totalMalas: Math.floor(totalJap / (data.ms || 108)),
      streak,
      optIn,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      todayKey: liveTk,
      todayJap,
      todayTimerSeconds,
      todayBreakdown,
      todayTimeBreakdown,
      history: hist,
      historyRV: histRV,
      historyKV: histKV,
      historySS: histSS,
      historyHK: histHK,
      historyRam: histRam,
      historySR: histSR,
      historyRM: histRM,
      historyNR: histNR,
      historyYg: histYg,
      historyVl: histVl,
      historyKaam: histKaam,
      history28: hist28,
      lbKH,
      khSlots: 3,   // RV and KH stored fully separately
      nameJapDeductKH: data.nameJapDeductKH || 0,
      historyKH: histKH,
      timerHistoryKH: timerHistKH,
      khDays: data.khDays || {},
      nameJapDeduct: data.nameJapDeduct || 0,
      nameJapDeductRV: data.nameJapDeductRV || 0,
      nameJapDeductKV: data.nameJapDeductKV || 0,
      nameJapDeductSS: data.nameJapDeductSS || 0,
      nameJapDeductHK: data.nameJapDeductHK || 0,
      nameJapDeductRam: data.nameJapDeductRam || 0,
      nameJapDeductSR: data.nameJapDeductSR || 0,
      nameJapDeductRM: data.nameJapDeductRM || 0,
      nameJapDeductNR: data.nameJapDeductNR || 0,
      nameJapDeductYg: data.nameJapDeductYg || 0,
      nameJapDeductVl: data.nameJapDeductVl || 0,
      nameJapDeductKaam: data.nameJapDeductKaam || 0,
      nameJapDeduct28: data.nameJapDeduct28 || 0,
      timerSeconds:
        _lbSumHistory(timerHist) + _lbSumHistory(timerHistRV) + _lbSumHistory(timerHistKH) +
        _lbSumHistory(timerHistKV) + _lbSumHistory(timerHistSS) +
        _lbSumHistory(timerHistHK) + _lbSumHistory(timerHistRam) +
        _lbSumHistory(timerHistSR) + _lbSumHistory(timerHistRM) +
        _lbSumHistory(timerHistNR) + _lbSumHistory(timerHistYg) + _lbSumHistory(timerHistVl) + _lbSumHistory(timerHistKaam) +
        _lbSumHistory(timer28Hist),
      timerHistory: timerHist,
      timerHistoryRV: timerHistRV,
      timerHistoryKV: timerHistKV,
      timerHistorySS: timerHistSS,
      timerHistoryHK: timerHistHK,
      timerHistoryRam: timerHistRam,
      timerHistorySR: timerHistSR,
      timerHistoryRM: timerHistRM,
      timerHistoryNR: timerHistNR,
      timerHistoryYg: timerHistYg,
      timerHistoryVl: timerHistVl,
      timerHistoryKaam: timerHistKaam,
      timer28History: timer28Hist,
    };

    // This function does not own the profile-derived fields (photo + ✔ badge).
    // A plain set() used to wipe them every time user data synced, so they are
    // re-derived from the private /profiles doc (source of truth) on every
    // write, and merge:true keeps any other client-written fields intact.
    const lbRef = admin.firestore().collection("leaderboard").doc(uid);
    let lbPhoto = "";
    let lbVerified = false;
    try {
      const [prevSnap, profSnap] = await Promise.all([
        lbRef.get(),
        admin.firestore().collection("profiles").doc(uid).get(),
      ]);
      const prev = prevSnap.exists ? (prevSnap.data() || {}) : {};
      if (profSnap.exists) {
        const p = profSnap.data() || {};
        lbPhoto = p.showPhoto === false ? "" : (p.photoSmall || p.photo || prev.photo || "");
        lbVerified = p.adminVerified === true ? true : ((p.adminVerified === false || p.revoked) ? false : (!!p.complete && p.mobileVerified === true));   // admin override wins; automatic ✔ needs an SMS-OTP-verified mobile
      } else {
        lbPhoto = prev.photo || "";
        lbVerified = !!prev.verified;
      }
    } catch (_e) { /* non-fatal: fall through with empty values */ }
    payload.photo = lbPhoto;
    payload.verified = lbVerified;
    await lbRef.set(payload, { merge: true });
    return null;
  });


// ============================================================
// Admin-only alert: a brand-new user signed in for the first time.
// Fires when users/{uid}/data/main is CREATED (first sign-in of an account).
// Goes ONLY to the developer accounts in DEV_EMAILS: kept in each admin's
// users/{adminUid}/pushInbox (shows in 🔔) and pushed to their saved devices.
// ============================================================
exports.notifyAdminsNewUser = functions.firestore
  .document("users/{uid}/data/main")
  .onCreate(async (snap, context) => {
    const uid = context.params.uid;
    const db = admin.firestore();
    let rec = {};
    try { rec = await admin.auth().getUser(uid); } catch (e) { /* deleted / ghost row */ }
    const email = (rec.email || "").toLowerCase();
    const devs = DEV_EMAILS.map((e) => e.toLowerCase());
    if (devs.includes(email)) return null;                       // admins' own accounts: no alert
    const gp = (rec.providerData || []).map((p) => p && p.displayName).find(Boolean);
    const name = rec.displayName || gp || "";
    const label = [name, email || rec.phoneNumber || ""].filter(Boolean).join(" · ") || uid;
    const title = "🆕 New user joined";
    const body = label;

    for (const devEmail of devs) {
      let dev;
      try { dev = await admin.auth().getUserByEmail(devEmail); } catch (e) { continue; }
      try {
        // One fixed id per (new user, admin): if Firebase delivers this trigger twice, or the account's
        // first doc is created twice, the second run finds the same doc and stops, so the admin gets exactly
        // one 🔔 entry and one push per new user (a random .doc() id used to make a second copy each time).
        const inboxRef = db.collection("users").doc(dev.uid).collection("pushInbox").doc("newuser_" + uid);
        try {
          await inboxRef.create({ title, body, ts: Date.now(), createdAt: admin.firestore.FieldValue.serverTimestamp(), kind: "newuser", about: uid });
        } catch (e) {
          if (e && (e.code === 6 || /already exists/i.test(String(e.message || "")))) continue;   // already alerted
          throw e;
        }
        const ds = await db.collection("users").doc(dev.uid).collection("data").doc("main").get();
        const tokens = new Set();
        const one = ds.exists && ds.get("fcmToken");
        const many = ds.exists && ds.get("fcmTokens");
        if (one) tokens.add(one);
        if (Array.isArray(many)) many.forEach((t) => { if (t) tokens.add(t); });
        if (!tokens.size) continue;
        // Android gets a DATA-ONLY message (no "notification" block) so the app's own service
        // (RjapMessagingService) builds the notification itself, with the colour logo, exactly like
        // "Backup Saved". Web/PWA devices still get a normal notification through "webpush".
        await admin.messaging().sendEachForMulticast({
          tokens: Array.from(tokens),
          data: { pid: inboxRef.id, kind: "newuser", rjapShow: "1", title, body },
          android: { priority: "high" },
          webpush: { notification: { title, body, icon: "/notif-icon.png", tag: "s:" + inboxRef.id } },
        });
      } catch (e) {
        console.error("notifyAdminsNewUser failed for", devEmail, e && e.message);
      }
    }
    return null;
  });


// ============================================================
// Mobile number verification (SMS OTP).
// The phone sends the SMS code through Firebase Auth and links the number to the account;
// THIS function reads the number from the verified token and writes it to the profile.
// Firestore rules stop the app from writing profiles/{uid}.mobile itself, so a number
// can only get into a profile after the owner proved they receive SMS on it.
// ============================================================
exports.verifyMyPhone = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError("unauthenticated", "Please sign in first.");
  const uid = context.auth.uid;
  let phone = (context.auth.token && context.auth.token.phone_number) || "";
  if (data && data.idToken) {                       // Android app: token of the natively linked user
    let dec;
    try { dec = await admin.auth().verifyIdToken(String(data.idToken), true); }
    catch (e) { throw new functions.https.HttpsError("unauthenticated", "Please sign in again."); }
    if (dec.uid !== uid) throw new functions.https.HttpsError("permission-denied", "Account mismatch.");
    phone = dec.phone_number || phone;
  }
  if (!/^\+\d{8,15}$/.test(phone)) throw new functions.https.HttpsError("failed-precondition", "Phone number is not verified yet.");
  await admin.firestore().collection("profiles").doc(uid).set({
    uid, mobile: phone, mobileVerified: true,
    mobileVerifiedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
  return { phone };
});


// ============================================================
// 🏆 TOURNAMENTS
//   joinTournament          – only ✔ verified users (complete profile + SMS-verified mobile, or admin-verified)
//   submitTournamentTaps    – the ONLY way a score changes. Checks speed, time order, the per-day cap and the
//                             daily rule: Radha Naam is accepted only after 11 RV malas (1,188 jap) that day.
//   finalizeTournament      – admin only; ranks everyone and fixes the winners.
// tournaments/{tid} is written by the admin app; tournaments/{tid}/entries/{uid} only by these functions.
// ============================================================
const TN_RV_DAILY = 11 * 108;
function _tnDayKey(ms, offMin) {
  return new Date(ms + (Number.isFinite(offMin) ? offMin : 360) * 60000).toISOString().slice(0, 10);
}
function _tnVerified(p) {
  if (!p) return false;
  if (p.adminVerified === true) return true;
  if (p.adminVerified === false || p.revoked) return false;
  return !!p.complete && p.mobileVerified === true;
}
function _tnId(v) { return String(v || "").replace(/[^A-Za-z0-9_-]/g, ""); }

exports.joinTournament = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError("unauthenticated", "Please sign in first.");
  const uid = context.auth.uid;
  const tid = _tnId(data && data.tid);
  if (!tid) throw new functions.https.HttpsError("invalid-argument", "Missing tournament.");
  const db = admin.firestore();
  const tRef = db.collection("tournaments").doc(tid);
  const [tSnap, pSnap, lbSnap] = await Promise.all([tRef.get(), db.collection("profiles").doc(uid).get(), db.collection("leaderboard").doc(uid).get()]);
  if (!tSnap.exists) throw new functions.https.HttpsError("not-found", "Tournament not found.");
  const t = tSnap.data();
  if (t.status !== "published") throw new functions.https.HttpsError("failed-precondition", "This tournament is not open for joining.");
  if (Date.now() > t.endAt) throw new functions.https.HttpsError("failed-precondition", "This tournament has ended.");
  const prof = pSnap.exists ? pSnap.data() : null;
  if (!_tnVerified(prof)) throw new functions.https.HttpsError("permission-denied", "Only verified users can join. Complete your profile and verify your mobile number.");
  const eRef = tRef.collection("entries").doc(uid);
  const eSnap = await eRef.get();
  if (eSnap.exists) return { joined: true, already: true };
  const name = (lbSnap.exists && lbSnap.get("displayName")) || prof.name || "Devotee";
  const photo = prof.showPhoto === false ? "" : (prof.photoSmall || "");
  await eRef.set({
    uid, name: String(name).slice(0, 60), photo,
    joinedAt: Date.now(), updatedAt: Date.now(),
    rn: 0, rv: 0, secRN: 0, secRV: 0, rvDays: 0, days: {}, lastT: 0, flags: 0, disq: false,
  });
  return { joined: true };
});

exports.submitTournamentTaps = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError("unauthenticated", "Please sign in first.");
  const uid = context.auth.uid;
  const tid = _tnId(data && data.tid);
  const items = Array.isArray(data && data.items) ? data.items.slice(0, 20) : [];
  if (!tid || !items.length) return { ok: true };
  const db = admin.firestore();
  const tRef = db.collection("tournaments").doc(tid);
  const eRef = tRef.collection("entries").doc(uid);
  return db.runTransaction(async (tx) => {
    const [tSnap, eSnap] = await Promise.all([tx.get(tRef), tx.get(eRef)]);
    if (!tSnap.exists || !eSnap.exists) throw new functions.https.HttpsError("failed-precondition", "Join the tournament first.");
    const t = tSnap.data(), e = eSnap.data();
    if (e.disq) throw new functions.https.HttpsError("permission-denied", "You were removed from this tournament.");
    const now = Date.now();
    const GRACE = 10 * 60 * 1000;                                   // taps made offline before the end may arrive a little late
    if (t.status === "finalized" || now > t.endAt + GRACE) throw new functions.https.HttpsError("failed-precondition", "This tournament has ended.");
    const off = Number.isFinite(t.tzOffsetMin) ? t.tzOffsetMin : 360;
    const minSec = Math.max(0.1, Number(t.minSecPerJap) || 0.2);
    let rn = e.rn || 0, rv = e.rv || 0, secRN = e.secRN || 0, secRV = e.secRV || 0, rvDays = e.rvDays || 0, flags = e.flags || 0, lastT = e.lastT || 0;
    const days = Object.assign({}, e.days || {});
    for (const it of items) {
      const k = it && it.k === "rv" ? "rv" : (it && it.k === "rn" ? "rn" : null);
      let n = Math.floor(Number(it && it.n)), sec = Number(it && it.sec);
      const t0 = Number(it && it.t0), t1 = Number(it && it.t1);
      if (!k || !(n > 0) || !(sec >= 0) || !isFinite(t0) || !isFinite(t1) || t1 < t0) continue;
      if (t1 > now + 15000) { flags++; continue; }                  // claims to be from the future
      if (t0 < lastT - 2000) { flags++; continue; }                 // overlaps / replays an earlier batch (two devices, resend)
      if (t1 < t.startAt || t0 > t.endAt + 2000) continue;          // outside the tournament window
      if (n > 600) n = 600;
      const span = (t1 - t0) / 1000 + 2;
      if (sec > span) sec = span;                                   // can't have been tapping longer than the batch lasted
      const qMinK = Number(k === "rv" ? t.minQRv : t.minQRn) || 0;         // admin's minimum Q for this naam (0 = none)
      const maxN = Math.floor(sec / Math.max(minSec, qMinK * 0.9)) + 3;                    // fastest believable jap rate
      if (n > maxN) { n = maxN; flags++; }
      if (n <= 0) continue;
      const dk = _tnDayKey(Math.min(t1, t.endAt), off);
      const d = Object.assign({ rv: 0, rn: 0, srv: 0, srn: 0, done: false }, days[dk] || {});
      if ((d.srv + d.srn + sec) > 14 * 3600) { flags++; continue; } // nobody chants more than 14 h of active time a day
      if (k === "rn") {
        if (d.rv < TN_RV_DAILY) { flags++; continue; }              // Radha Naam stays locked until 11 RV malas are done today
        d.rn += n; d.srn += sec; rn += n; secRN += sec;
      } else {
        d.rv += n; d.srv += sec; rv += n; secRV += sec;
        if (d.rv >= TN_RV_DAILY && !d.done) { d.done = true; rvDays++; }
      }
      days[dk] = d; lastT = Math.max(lastT, t1);
    }
    secRN = Math.round(secRN * 100) / 100; secRV = Math.round(secRV * 100) / 100;
    tx.update(eRef, { rn, rv, secRN, secRV, rvDays, flags, lastT, days, updatedAt: now });
    const todayKey = _tnDayKey(now, off);
    return { rn, rv, secRN, secRV, rvDays, flags, todayKey, today: days[todayKey] || { rv: 0, rn: 0, srv: 0, srn: 0 } };
  });
});

exports.finalizeTournament = functions.https.onCall(async (data, context) => {
  const email = ((context.auth && context.auth.token && context.auth.token.email) || "").toLowerCase();
  if (!context.auth || !DEV_EMAILS.map((x) => x.toLowerCase()).includes(email)) {
    throw new functions.https.HttpsError("permission-denied", "Admins only.");
  }
  const tid = _tnId(data && data.tid);
  if (!tid) throw new functions.https.HttpsError("invalid-argument", "Missing tournament.");
  const tRef = admin.firestore().collection("tournaments").doc(tid);
  const tSnap = await tRef.get();
  if (!tSnap.exists) throw new functions.https.HttpsError("not-found", "Tournament not found.");
  const t = tSnap.data();
  const es = await tRef.collection("entries").get();
  const rows = [];
  es.forEach((d) => { const x = d.data(); if (!x.disq) rows.push(x); });
  rows.sort((a, b) =>
    ((b.rn || 0) - (a.rn || 0)) || ((b.rvDays || 0) - (a.rvDays || 0)) ||
    (((a.secRN || 0) / Math.max(1, a.rn || 0)) - ((b.secRN || 0) / Math.max(1, b.rn || 0))) || ((a.updatedAt || 0) - (b.updatedAt || 0)));
  const prizes = Array.isArray(t.prizes) ? t.prizes : [];
  const winners = [];
  prizes.forEach((pz, i) => {
    const r = rows[i];
    if (r && (r.rn || 0) > 0) winners.push({ rank: i + 1, uid: r.uid, name: r.name, rn: r.rn || 0, amount: pz.amount || "", paid: false });
  });
  await tRef.update({ status: "finalized", winners, finalizedAt: Date.now() });
  return { winners };
});

// Passwordless email sign-in (6-digit code + button), sent from Gmail. See emailCode.js
exports.emailCode = require("./emailCode").emailCode;
