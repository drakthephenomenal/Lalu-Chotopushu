// v777: Center Stotra section heading; preserve rv-done corner badge class on pad refresh; ensure cache bust for Chaurasi Ji & Sevak Vani daily badges.
// v775: Radha Vallabh stotram cards: top Ashtayam/4 Ved row, progress badges; compact audio player keeps arrows visible.
// v733: Book cards show complete 12 Skandhas and requested author / Gita Press credits.
// v701: B&C and N&M tab pictures flip at normal size; only a tap enlarges.
// v662: B&C › Ekadashi: nakshatra boxes + coloured nakshatras line, vaar-based explanations, phone-fit tables, Pratipada row, mahatmya of all 26 Ekadashis.
// v649: B&C › new Ekadashi tab (Ekadashi engine: fast date + parana window, Vaishnava/GCAL and Smarta rules).
// v648: Photo edit: tapping a photo's ✅ hides its outline; tapping the stats/target/clock area ends edit mode.
// v647: Jaya Radha-Madhava video is pre-loaded like Gopi Geet so it autoplays on open (iOS).
// v646: Nrisimha Arati (renamed; Movie version + Version 2 audio) and new Nrisimha Pranam Mantra stotram.
// v645: YouTube audio for Mangalacharan, Bhoga Arati, Gaura Arati, Pancha-tattva Vandana, Guru Vandana; (ISKCON) tag on Jaya Radha-Madhava.
// v644: new Gaudiya kirtan 'Jaya Radha-Madhava Kunja-Bihari' (Bangla + Hindi) with YouTube video, listed before Mangalacharan.
// v643: photo icons - Bhaktivinoda Thakura (Vaishnava Vandana, Gaura Arati, Bhoga Arati) and Narottama Dasa Thakura (Guru Vandana, Pancha-tattva Prarthana) in the Brahma Madhva Gaudiya S&V section.
// v642: Side-positioned photo upload buttons; uploads start in the selected upper-side area.
// v617: S&V Dashbidh Naam Aparadh Padma Puran shloka 17 term updated to সন্মানাপরাধঃ with revised Bengali meaning.
// v616: audio mode shows nothing at the top (bottom player bar only); Gopi Geet version switch moved into the reader's 🎧 sheet.
// v615: text size now applied by a stylesheet rule (first open == manual size); own links/files: play as video (player on top) or audio (bottom bar).
// v614: every stotram card has an "add your own YouTube / link / audio-video" button just above Open.
// v613: Dashbidh Naam Aparadh - Hindi source slokas (Narad Puran 22-24, Padma Puran 15-18) with shabdartha + anuvad.
// v612: text-size pill always shows T n/N; default size 6 (Android/phone) / 10 (iPad); Dashbidh Naam Aparadh tile moved below Divya Darshan.
// v611: photo icons - Shikshashtakam (Chaitanya Mahaprabhu), Krishnadas Kaviraj Goswami; Lakshmi Nrisimha stotram gets Shankaracharya icon and is also listed in the Smarta folder.
// v610: Gopi Geet - Indresh ji (audio) now uses the same bottom player bar as Sikshastakam (YouTube plays as audio).
// v609: "more versions available" label on the stotram box audio dropdown.
// v608: Gopi Geet - Maharaj Sri (video) / Indresh ji (audio only), player at the top.
// v607: choose the audio on the stotram box before opening.
// v606: Gopi Geet video player (2 versions); Shikshashtakam, Radhikashtakam, Lakshmi Nrisimha stotram autoplay YouTube audio.
// v590: repo layout - photos/ and media/ folders; video links point into media/videos.
// v589: Jap Shrink Guard — backups with less jap than before are refused unless a Reset/Deduct tagged it; restore warns when the backup has less jap.
// v579: Manual Drive upload button now saves into the "Manually Uploaded Backup" sub-folder and the file name ends with _M (like _D daily, _S session).
// v573: Auto Drive backup — Android app now uses a native offline-safe queue (one backup file per session, uploaded when internet returns even with the app closed; daily file at the chosen time).
// v572: NEW automatic Google Drive backup (Settings > Auto Drive Backup): daily at the chosen time (offline -> as soon as internet returns) + after each session. Cloud Function driveBackupUpload gained an optional overwrite flag.
// v571: Removed unused driveBackupDailyEnabled / driveBackupHour / driveBackupMinute settings (defaults, cloud sync payload, restore).
// v570: Removed ALL automatic backup code (12-hourly local JSON file save, daily Drive auto-backup toggle/catch-up/background upload). Manual Download / Drive / Share backup buttons unchanged.
// v569: Leaderboard jap counts shown exactly in K / L / Cr style (11,943 -> 11K 943).
// v568: Lifetime/Daily stat lines use the same font as the count line; total line directly under RV; Leaderboard shows EXACT jap counts (no K/L/Cr rounding).
// v567: Daily/Lifetime header layout (label, %, Q) now also forced from app.js with inline !important so no stylesheet/older markup can push the % away from the label.
// v566: Daily/Lifetime header — % sits right next to the label (CSS-enforced); Q stays at the right border.
// v565: Lifetime lines (R / RV / KV / total) and Daily/Lifetime headers all start at the left border; Q stays at the right border.
// v564: Daily/Lifetime header — label at left border, % right next to it, Q at the right border; header shrinks to fit instead of clipping Q.
// v563: Lifetime box — one line each: RV: 108 (1 mala) / R: 14K 904 (138 mala) / KV (when any); total line 'R+RV = 139 Mala done'. KV now counts in the lifetime total in every R/RV/KV mode. Lifetime lines never wrap — font shrinks automatically when numbers get huge.
// v526: Offline: jap-display photos loaded online now open instantly offline (remembers which file type worked; uncached photos fail fast instead of hanging).
// v509: Jap-screen sign-in popup now starts Google sign-in directly (button: Sign in with Google) instead of opening Settings.
// v508: KV mode shows lifetime target again; Jap nudges are now square-cornered, transparent and sit on the tap area; Settings refreshes sampraday cards on open.
// v507: KV japs count toward the lifetime target again (% bar + R/RV total include KV); KV mode shows its own total without target text.
// v506: Jap-screen nudges — first open (preserve data / sign in), later opens: sign-in reminder if signed out, GPS reminder if GPS off. Translucent, ✕ dismissible, auto-fades.
// v505: Jap screen now auto-corrects when the selected jap type doesn't belong to the active sampraday (e.g. Vallabh jap shown while Harivangshi is ON).
// v504: Harivangshi Lifetime box — KV shows only KV total (no target text, no R/RV); R/RV show only R+RV (no KV). % bar kept.
// v503: Min tap delay default is now 0.2s for every jap type (0 = off); Jap ⚙️ panel widened so Hindi / Bangla buttons stay inside the box.
// v502: Min tap delay per jap type is in BOTH places — Settings › Jap Targets cards and the Jap screen's left ⚙️ panel (kept in sync).
// v501: Min tap delay (seconds) per jap type now lives in the Jap screen's left ⚙️ panel (applies to the selected jap type; taps faster than it are ignored; synced to cloud).
// v482: Saved Purashcharan can be edited (mantra, akshara, jap per akshara, start, daily target, manual jap, ticks, done) and restarted from now at 0; tap on My Profile photo opens the enlarged viewer; the full-screen "Loading from cloud" gate now also shows on sign-out -> sign-in without closing the app, with a percentage bar (10% start, 35% account, 65% cloud data, 100% ready) like the opening splash; the two flip-dots on the Session / Today Actual Jap / Screen Time boxes moved to the bottom-right; Sign in with phone number is shown, and passwordless email sign-in with 6-digit code + Sign in button (same device: tap button; other device: shows code), via /api/email-code; modern sign-in screen (Google / Zoho / Phone / Email buttons, slide-up sheet for phone + email).
// v481: Tournament settings: removed the 'Fastest allowed jap' box (minimum Q per naam replaces it).
// v480: Tournament minimum Q: jap screen ignores taps sooner than the admin's minimum Q (set per naam in tournament settings).
// v479: Manual Add / Deduct jap works during a tournament (does not affect the tournament score).
// v478: Tournament pre-join before the start (button says Pre-join, countdown, screen refreshes when it goes live); jap only after start.
// v477: Live tournament: animated 🏆 on the Family tab of the bottom bar and in the tournament banner.
// v476: Tournament jap screen: no Diwali text/pill, floating Done button only, full height like the main Jap screen.
// v475: Tournaments: leaderboard rows now like the Family board (R + RV with malas, time, Q, Total, verified badge, online dot); jap screen uses the normal ▼ Radha / Radha Vallabh selector (no top boxes; Radha locked until 11 RV malas); Daily target only for RV; Lifetime box becomes Tournament Total; tournament banner sits right below Join Family Board.
// v474: Tournament jap now uses the real Jap screen (both gear icons, bead ring, iPad layout, no Brahma Muhurta/Sandhya Kal); leaderboard uses the real Leaderboard look.
// v473: Tournament jap screen: mala bead ring (108 beads + Sumeru), animated gear (deity / Hitju-Gurudev / count size), mala-complete glow.
// v472: Tournaments: leaderboard shows RV too; Q turns red (RN < 0.5s, RV < 1.5s); jap screen looks like the main one (Radha Vallabh deity + Hit Ju Maharaj + Gurudev).
// v471: Tournaments (admin create/manage, verified-only join, server-checked scoring, RV-first daily rule, tournament jap display, all-participants board).
// v463: Profile: SMS-OTP verified mobile number (country code), present address wording, WhatsApp/Telegram ticks.
// v462: Admin Tools: Users Without Notifications list (+WhatsApp) and an admin-only alert when a new user joins.
// v461: Pushes: server keeps every push (pushLog / pushInbox) and the app pulls missed ones into the bell + popup; app open = popup AND silent Android-bar banner; app closed = reminder tone (rjap_push_v2).
// v460: Notifications: in-app popup (Read later / Open), soft chime instead of the reminder tone while the app is open, every notification also kept in the bell inbox.
// v435: Verified badge swapped to the transparent gold-lotus icon (no blue cloud/text); sized for the taller shape.
// v452: Push: every installed phone joins the 'all' topic (signed in or not) and is asked for permission on every open until answered; broadcast function sends to the topic.
// v434: Leaderboard: verified users get a large Verified badge filling the space between the name and the jap count (taller row; smaller on phones). Small inline badge kept for profile/admin.
// v433: Verified badge now uses the new gold-lotus 'Verified' icon (embedded in style.css as one background image, sized with the text and vertically centred on the name).
// v432: Leaderboard: your own row uses this device's exact RV and KH counts (no more KH/RV label flipping when an older build wrote the cloud entry).
// v431: Harivangshi and Haridashi treated as separate sampradays for the calendar target colour and the leaderboard streak (each uses only its own count and target).
// v430: Leaderboard shows R, RV and KH separately (exact split, short 'KH' label); Jap screen counters redraw immediately when switching Harivangshi/Haridashi.
// v429: Sampraday fixes — calendar and day popup now count every sampraday (incl. Kaam) and show Radha / RV / KH as separate rows; sampraday-specific target colour, best streak and leaderboard streak; calendar refresh matches the grid.
// v427: Shree Sampraday - Ramanuj branch (Narayan naam jap): stats, N&M, leaderboard, own deity/guru/acharya display.
// v426: N&M lists every trait (RV, RV Audio, KH) in all sampradays; no KH Audio; SitaRaam/Raam in manual add-deduct.
// v425: Vaishnav Vandana (Stotram) now has YouTube audio.
// v423: Ramanandi mode - SitaRaam + Raam chants (stats, N&M, leaderboard) and own Deity/Guru/Acharya jap display.
// v416: Backup/Export JSON now also carries the Drive-allowed flag (with favourites).
// v415: Drive permission is remembered on the server + synced to the account, so every device uploads in one tap (no popups) once allowed anywhere.
// v414: Drive on web: permission once → server keeps it (no more popups). Falls back to 1-hour mode if the server step fails, and shows why.
// v413: Drive token kept across reopens (~1h) and account hint passed, so Google's account screen no longer reappears on every upload.
// v412: Drive backup is one tap again once allowed (no extra 'Continue Upload' card).
// v411: ★ Favourite pads — star on every pad in the ☰ pad list + a ★ tab to see only favourites (synced + in backup).
// v410: Drive button shows ✅ once allowed; first Drive backup asks to allow first; privacy note removed.
// v409: Friendlier Drive permission wording ('Allow Google Drive to Upload Your Backup JSON File') + privacy note.
// v408: Drive backup on iPad/web/Android-Chrome now uploads straight from the browser (no server token step), into folder 'Radha Naam Jap Backups'.
// v407: Drive connect errors now show the real reason from Google/server.
// v406: Settings now has a 'Give Google Drive access' button (for anyone who missed Drive permission at first login).
// v405: Drive connect offered once at first Google login in browsers (Android Chrome/iPad); Android app re-asks Drive consent properly and shows a clear error if Google issues no token.
// v404: Drive JSON backup now works on iPad/web: asks for Google Drive access with a one-tap 'Connect Google Drive' popup (Google Identity Services).
// v403: Google sign-in now always shows the account chooser (web: prompt=select_account; Android: native Google session cleared on sign-out and before sign-in).
// v402: Hit Chaurasi group screen now has Mangala pads / Ras pads buttons that play each type as a group (loop ON/OFF works).
// v401: Wish text can now be edited on the current and queued wishes (was fulfilled only); Gift Your Jap entries can now edit date and stotram name/count, and a stotram can be edited before adding. Cloud sync fixes: no more hanging 'Loading from cloud…' / save-blocked, unsynced jap is kept on reopen. New 'Maharaj Ji' voice for Hit Caturashi Ji and Sri Radha Sudha Nidhi.
// v387: Language popup (Hindi / Bangla / Skip) shows BEFORE the app opens (not after sign-in) whenever this device has no saved language.
// v385: Switching app language (Hindi/Bangla) now also switches the jap types in the Jap dropdown + jap text (unless a jap language was chosen separately).
// v384: Splash/loading screen now follows the saved language (Bangla/Hindi) — ring text + title.
// v383: 28 Names Audio Chant button is now hidden unless Audio Mode is on (like the other audio buttons).
// v382: Yugalashtakam author = Shri Jiva Goswami; word-by-word meaning + translation (Bangla + Hindi) added to Yugalashtakam, Gurvashtakam and Shad-Goswamy-Ashtakam.
// v381: Yugalashtakam now has a second YouTube version (voice button: Original / Version 2).
// v380: New stotram — Jay Nrisimha Shri Nrisimha (Bangla + anuvad) with YouTube audio.
// v379: New stotram — Shri Shri Shad-Goswamy-Ashtakam (Bangla + Hindi) with YouTube audio, in Bangla Gaudiya stotrams.
// v364: New users & guests start with default daily targets (Radha 108 malas, Radha Vallabh 11 malas, 28 Names 36 cycles, Krishnay Vasudevay 12 count, Kaam Vijay 1 mala); 🔥 streak now counts a day when the Radha OR Radha Vallabh target is fulfilled.
// v365: Hit Chaurasi pad picker now has 3 tabs: all pads / Mangala pads / Ras pads.
// v363: Admin Mode - developer can change a viewed user's display name (saved to their account + durable name copy), even if they haven't joined the leaderboard.
// v362: JSON backup keeps the display name - restoring it refreshes Settings and re-saves the cloud copy.
// v361: Display name no longer gets erased after reinstall / re-login - saved in its own cloud doc, restored before any sync, and an empty cloud value can never blank it.
// v360: Gift Your Jap - editing a gift now shows how much more jap is still available (live).
// v359: S&V search also finds Useful Videos+ Links (videos + saved links). v358: S&V — search bar on every page (English / Hindi / Bangla, e.g. "gajendra" finds गजेन्द्र मोक्ष / গজেন্দ্র মোক্ষ). N&M — 3 Lifetime cards under the date (All · Without wish/gift · My selected traits).
// v357: Ghost Mode renamed to Admin Mode; Admin Leaderboard rows open that user's profile (developer-only); Admin list shows Google account name + nickname.
// v354: Add / Deduct Jap Manually — 🎧 audio chips (Radha, Radha Vallabh, Krishnay Vasudevay, Kaam Vijay) always shown; every audio Add / Deduct card (Stats + 28 Names Audio) now has Today, Other Day and Before this app (Lifetime).
// v353: Add / Deduct also adds / deducts the matching audio time (fixed loop length).
// v352: Audio modes (R-A / RV-A / KV-A / KM-A / 28N-A) - Add / Deduct in Statistics; 28 Names audio has its own section in the 28 Names stats.
// v351: Leaderboard - audio chanting always shows as R-A / RV-A / KV-A / KM-A / 28N-A (no more flipping back to plain R); your own row uses this device's live audio counts.
// v350: Audio chant animation (Radha Audio + Radha Vallabh Audio) now always rises from the centre of the display; Stats audio tabs are always visible (no longer need Audio Mode).
// v349: Jap-screen Lifetime box text now wraps inside the box; Stats show each jap type (Radha / RV / KV / Kaam / 28 Names) as ONE card with a Normal / Audio toggle.
// v348: Radha Vallabh / Krishnay Vasudevay / Kaam Vijay audio now have their own History, Audio Chant Log, Stats cards and Leaderboard lines (RV-A, KV-A, Kaam-A).
// v347: Audio Mode now also works for Radha Vallabh Shri Harivansh, Krishnay Vasudevay and Kaam Vijay (audio/radha_vallabh_shri_harivansh.mp3, krishnay_vasudevay.mp3, kaam_vijay.mp3).
// v346: Divine Darshan - added Radha Piyo Ju and Radha Mohan Ju (Radha Keli Kunj, Radha Vallabh Sampraday); new "Seva" line on deity pages.
// v345: 28 Names Audio is counted separately (28-A) in Stats, History and the Leaderboard, like Radha Audio (R-A); Audio Mode chip wording updated.
// v344: 28 Names audio - the name shown follows the clip being played (all modes), faster sync.
// v343: 28 Names Audio Chant (audio/28name_0.mp3) - one clip finished = 1 name counted; precached for offline.
// v342: Audio Mode - Chanting (counted) vs Listening only (not counted); 28 Names + stotram/pad audio locked while the chant plays ("turn off audio chanting first").
// v341: Audio Mode stop limits - type malas OR time, the other (and jap count) is calculated; Save button.
// v340: Audio Mode ON = manual touch on the Radha jap display is disabled (playing or not).
// v339: Daily card - Audio Chant button moved to its own row; tap count + undo moved onto the malas line (no more overlap).
// v338: Audio Chant (audio/radha_naam_chant.mp3) precached for offline.
// v355: Radha Naam Track 1 (audio/radha_naam_track_1.mp3) added as an Audio Mode option.
// ═══════════════════════════════════════════════════════
// RadhaNaam SudhaRasam — Service Worker  v236
// v336: NATIVE BACKGROUND PLAYBACK — Android foreground media service keeps stotram / pad audio playing with the screen off; WebView no longer needs a tap to autoplay.
// v335: BACKGROUND PLAYBACK — verse clips now reuse ONE audio element so auto-next keeps playing with the screen off; auto-next no longer breaks if the page can't redraw; Media Session (lock-screen / notification play, pause, next, previous).
// v334: S&V folder card "Sevak Vani" renamed to "Sevak Vani o Sevak Ji'r anyanya rachana" (Bangla + Hindi).
// v333: AUTOPLAY everywhere — Seva sections with YouTube pads start pad 1 on open; Geet Govindam songs and Gita chapters start their audio when opened; stotrams that resume on a verse with no clip start from the first clip; if the phone blocks autoplay, audio (stotram / deity bhajan / Ved / Padavali) starts on the next tap; Useful Videos mp4 starts muted if sound is blocked.
// v324: S&V — "Priyo Stotra & Padsamuh" folder removed (Haridasi poets → Haridasi folder; Dhruvdas pads → Dhruvdas folder in Radha Vallabh; rest in Radha Vallabh main list); "Favourite Videos" renamed "Useful Videos+ Links" and moved to the bottom, just below Kazi Najrul.
// v323: FIX unstyled / broken-image first load on slow mobile networks. The fetch handler gave up after 2–2.5s and, when nothing was cached yet (first open, or right after a cache bump), returned a plain "Offline" 503 for style.css / app.js / images — so the page showed with no CSS. It now keeps waiting for the network when there is nothing cached to fall back on (cached copy is still used instantly when it exists). Also: Radha Vallabh folder re-organised into sub-folders; Guru Vandana video + translation; Vrindavan Dham Namavali YouTube audio.
// v322: S&V re-organised by sampraday — new folders: Haridasi (Kelimal + Haridasi poets from Priyo Stotra), Priyo Stotra & Padsamuh (own folder, out of Radha Vallabh), Nimbark (all Jayadeva), Vallabh/Rudra (Pushtimarg: Madhurashtakam, Nandakumar Ashtakam), Ramanandi (Hanuman), Ramanuj (coming soon), Shankaracharya (copies for playing); Krishna/Shiv/Gita unchanged.
// v321: Sfut Vani (sfv) gets the ☰ pad list (bottom-left) to jump to any pad — 23 pads then 4 dohas — like Hit Chaurasi / Sevak Vani.
// v320: Bhagavad Gita (700 shlokas) is now pre-loaded in the background once S&V is shown / app is online, so the first tap on Open opens it immediately (before, the first tap only started a download and it opened on the 2nd tap); repeated taps while loading no longer stack.
// v319: Kelimal gets the ☰ pad list (bottom-left) to jump to any pad; Bayalis Leela gets a ☰ verse list inside each leela (scrolls to the chosen verse), like Sevak Vani.
// v318: Hindi Hit Chaurasi text now bundled in stotrams.js (LYRICS_HI.hcj) — Hit_Caturashi_Ji_clean_lyrics.txt no longer needed; Hindi opens instantly.
// v317: Hindi Radha Sudha Nidhi text now bundled in stotrams.js (LYRICS_HI.rsn) — Radha_Sudha_Nidhi_Hindi.txt is no longer needed and Hindi opens instantly.
// v316: Radha Sudha Nidhi (Bengali) opens instantly (no Hindi file download needed any more); Sevak Vani always opens on its section index first, with a faster picker fade-in.
// v315: Radha Sudha Nidhi (Bengali) — shlokas 41–270 were stored as one merged block (all Bengali শব্দার্থ/অর্থ showed on page 41); now one pad per shloka.
// v314: Sevak Vani sections now open pad-by-pad (one card per pad, swipe/arrows, Translation toggle with শব্দার্থ + অর্থ, ☰ pad list) like Radha Sudha Nidhi / Hit Chaurasi, instead of one flat page.
// v310: Added Hey Virat Purush bhajan, full Hindi/Bangla Beyalish Leela (44 leelas), Padyavali, Leela Anukramanika, Rasik Namavali, Vani Prasansa and 25+ more Radha Vallabh texts; Hindi fills for Sevak Bani etc.
// v309: bumped cache to force-invalidate stale stotrams.js — Radha Sudha Nidhi verse text re-checked against the ideal text for all 270 shlokas; শব্দার্থ corrected in shlokas 109, 134, 148, 178, 183, 230, 239.
// v308: Translation of Kelimal + Hit Caturashi Ji is developer-only (note shown to others until dismissed).
// v307: Added Kelimal (Swami Haridas ji, 110 pads — Bangla + Hindi with meaning) under Radha Vallabh Sampraday.
// v306: Radha Sudha Nidhi Bangla অর্থ for shlokas 1–40 re-based on the Hindi व्याख्या (নোট paragraphs kept as-is).
// v305: Radha Sudha Nidhi (Bangla) — word-by-word শব্দার্থ lines added for shlokas 1–10 too.
// v304: Radha Sudha Nidhi (Hindi) — word-by-word शब्दार्थ lines added for shlokas 1–10 (official व्याख्या untouched).
// v303: Added Nandakumar Ashtakam (Bangla + Hindi lyrics, audio/nka_1.mp3) to S&V \u2192 Shree Krishna.
// v300: Added Gopal Ashtakam (Bangla + Hindi lyrics, YouTube audio) to S&V → Shree Krishna.
// v231: Rashikan carousel now opens with the Vrindavan Hari-Traya group photo; Bangla spelling fixed to হরিত্রয়.
// v230: Android app reads Divine Darshan photos live from the site (deities/ no longer bundled in the APK).
// v229: Divine Darshan opens on "All" by default; list preview falls back to the real photo if a thumbnail cannot be saved.
// v228: Navrangi Lal Ji history (found in well by Hit Harivansh), placed under Deoband.
// v227: Hindi "samaj-gayan" changed to "pad gayan".
// v226: Added Radha Navrangi Lal Ji; renamed Laal ju deities; Bengali "pad gaowa" wording.
// v225: Divine Darshan list cards now build their preview image automatically (no need to open the deity first).
// v224: Rasik Jan o Bhakta Jan — 'विस्तार से पढ़ें' detailed biography sheet (61 of 79 saints).
// v223: Divine Darshan of Vrindavan Deities (S&V). Deity photos (deities/<name>/N.jpg|png|webp)
// are served stale-while-revalidate from a persistent cache (radha-jap-deities-v1) that is NOT
// wiped on app updates; audio and list.txt are left to the browser (Range streaming / always fresh).
// v221: bumped cache to force-invalidate stale app.js/style.css — Rasik Jan
// carousel now follows the serial (Hari-Trayi → Rasik Jan → Acharyas → ...)
// with a short note per saint.
// v220: bumped cache to force-invalidate stale style.css — bead ring glow
// filters restored to single lightweight drop-shadows (3 stacked large
// blurs per filled bead made the Jap tap screen laggy as the mala filled).
// v219: bumped cache to force-invalidate stale app.js / style-stotram.css /
// index.html, and precache 79 new portrait photos under ./rashikan/ — adds a
// "Rasik Jan o Bhakta Jan" folder (Stotram section) with an autoplaying photo
// carousel (swipe or arrows to move manually, 3s autoplay), captioned in
// Hindi or Bangla by the Settings language. style-stotram.css cache-busting
// query bumped ?v=128 -> ?v=129.
// v219: bumped cache to force-invalidate stale app.js / style-stotram.css / index.html —
// Ashtayam Seva list now shows a live GPS-based timer under each seva (starts at /
// starts in / time left) and Settings → Daily Reminder gets 8 Ashtayam Seva reminder
// toggles. style-stotram.css cache-busting query bumped ?v=127 -> ?v=128.
// v218: bumped cache to force-invalidate stale app.js / style-stotram.css /
// ashtayam_seva_{hi,bn}.html — Ashtayam Seva pads are now shown verse-by-verse
// (line per line, as on bhajanmarg.com) and every pad has a permanent inline
// audio player below it instead of the YouTube button + bottom bar. index.html's
// style-stotram.css cache-busting query bumped ?v=126 -> ?v=127 alongside this.
// v217: bumped cache to force-invalidate stale app.js — Ashtayam Seva pads play
// in-app as audio (video hidden) via the YouTube embedded player.
// v216: bumped cache to force-invalidate stale app.js/stotrams.js/style-stotram.css —
// adds Ashtayam Seva Paddhati (9 sections, ./ashtayam_seva_{hi,bn}.html)
// as the first item in the Radha Vallabh Sampraday stotram folder.
// v215: bumped cache to force-invalidate stale panchanga.html/js/css —
// fixes two "Others' Rashi Profiles" bugs: (1) the 30s background refresh
// was unconditionally re-rendering #vp-others-card back to the saved-
// profiles LIST even while a user was viewing one profile's detail page,
// making the screen appear to randomly "go back" every 30 seconds;
// vpOthersRenderList() is now skipped (and the open detail re-rendered
// instead) while _vpViewingOtherProfile is set. (2) the premium MSD
// (Mahadasha/Saturn) cards relied entirely on background + box-shadow for
// their visible edge (border: none) — any client still on a cached
// pre-redesign panchanga.css (or any environment where the gradient/glow
// failed to paint) rendered them as flat unstyled text with no visible
// card at all. Added a plain fallback border. index.html's panchanga.css/
// .js cache-busting query bumped from ?v=160 to ?v=161 alongside this —
// that's the change that actually forces every cache layer (browser HTTP
// cache, this SW's cache, any CDN) to treat these as new URLs, since this
// SW's own local-asset cache key strips query strings and a bare CACHE
// bump here doesn't by itself invalidate anything upstream of it. Web/PWA
// clients still running the old cached panchanga.js/html/css now pick up
// the current build on next load.
// v214: bumped cache to force-invalidate stale app.js — v213's bead-ring
// fix (pageshow/visibilitychange) turned out to not be the whole story:
// on iPad the ring's bottom edge can still drift after Safari's
// collapsible toolbar auto-hides a moment after load, growing the
// 100dvh viewport AFTER the ring already measured/drew at the smaller,
// toolbar-still-visible height — a resize that iOS doesn't reliably
// surface as a plain window "resize" event. Added a window.visualViewport
// resize listener plus a blunt ~3.6s post-load re-measure timer (both
// web/iPad only) so the ring converges on the right geometry regardless
// of which exact event does or doesn't fire on a given iPad. Android
// untouched. Web/PWA clients still running old app.js now pick up this
// build on next load.
// v213: bumped cache to force-invalidate stale app.js — the bead-ring
// cold-start revival (added for iPad's "lower border missing" bug) only
// ever ran on the "load" event, which does NOT fire when iOS Safari
// restores the page from its back-forward cache (bfcache) — the actual
// common case of switching away from the app and back, not a true
// relaunch. Added pageshow (event.persisted) and visibilitychange
// listeners so the ring self-corrects on those paths too, not just a
// genuine cold load. Web/PWA clients still running the old app.js now
// pick up this build on next load.
// v208: local JS/CSS/HTML assets (app.js, style.css, panchanga module,
// etc.) now use the SAME network-first strategy the navigate handler has
// used since v154, instead of cache-first/stale-while-revalidate. Root
// cause of "new version doesn't show up until the SECOND app open":
// even once an updated SW has installed and activated in the background,
// the old cache-first strategy for these files would still serve
// whatever was already cached instantly and only refresh it in the
// background for the load AFTER that — so a real code change always
// needed two cold opens to actually appear on screen, not one. Now, with
// a working connection, every local asset is fetched fresh (2.5s
// timeout) on each load and the cache is only a fallback for a slow/
// offline connection — so PWA users see the latest deployed version the
// very next time they open the app, not the time after. Bumped cache to
// force this change to take effect (existing behavior for external CDN
// assets and Firestore/FCM messaging is unchanged).
// v207: bumped cache to force-invalidate stale panchanga.html/js/css —
// tapping a saved profile in the "Others" folder popup no longer closes
// that popup and jumps to the main page's card. Its full breakdown
// (Vaar strip, Rashi card, Dasha/Sade Sati bar, full anga list) now
// renders as a page INSIDE the same #vp-others-overlay folder, with a
// "← Back to Profiles" button that returns to the saved-profiles list
// without leaving the folder. The folder popup itself is now full-screen
// (like the calculator) instead of a small 360px popup, since it needs
// the same room to show that detail. Web/PWA clients still running the
// old cached panchanga.js/html/css now pick up the current build on
// next load.
// v206: bumped cache to force-invalidate stale panchanga.html/js/css —
// fixes the REAL cause of "Save as Their Profile" doing nothing: the
// button's onclick="vpOthersSave(_vpHoroEditingOtherId)" referenced a
// variable that only exists inside panchanga.js's own IIFE closure —
// inline onclick attributes resolve against the global scope, so that
// lookup threw a ReferenceError before vpOthersSave() ever ran, every
// time, for every user. The button now calls vpOthersSave() with no
// argument, and the function reads its own closure variable internally
// instead. This also means the "Others" folder popup — already built
// in v201/v203 — can finally hold anything, since nothing could ever
// actually get saved into it before now. Web/PWA clients still running
// the old cached panchanga.js/html now pick up the current build on
// next load.
// v205: bumped cache to force-invalidate stale panchanga.html/js/css —
// "Calculate Rashi" inside the Add/Edit Profile popup (Your Rashi or
// Others) now shows the FULL breakdown right there — Vaar strip, Birth
// Moon Rashi card (with lord/deity), Mahadasha & Sade Sati bar, and the
// complete Tithi/Nakshatra/Yoga/Karana anga list — instead of just the
// Rashi name. Fixes report that calculating an Other profile's rashi
// showed only the Moon sign with no other detail. Web/PWA clients still
// running the old cached panchanga.js — where the inline result was
// Rashi-name-only — now pick up the current build on next load.
// v204: bumped cache to force-invalidate stale panchanga.html/js/css —
// "Calculate Rashi" inside the Add/Edit Profile popup (Your Rashi or
// Others) no longer closes that popup and jumps to the main page's
// result section. It now shows a compact inline result right there,
// directly above the existing Save button, so calculating and saving
// happen in one place instead of the flow appearing to "leave" the
// popup. The old full-page result view is kept only for a bare
// calculator with no save option, which no current button reaches.
// v203: bumped cache to force-invalidate stale panchanga.html/js/css —
// the header "Others" button now opens a dedicated list popup
// (#vp-others-overlay) showing saved other-person profiles directly,
// instead of scrolling down to a section buried below the whole
// "Your Rashi" breakdown. Adding a profile opens the existing
// calculator on top of this popup as before; tapping a saved profile
// closes the popup and shows that profile's full breakdown further
// down the page, unchanged. Web/PWA clients still running the old
// cached panchanga.js — where "Others" scrolled into the buried
// section instead — now pick up the current build on next load.
// v202: bumped cache to force-invalidate stale app.js — ships the real
// delta-sync rework: fbPushDelta() now actually sends only changed
// fields (arrayUnion for grow-only logs like malaLog/activityLog)
// instead of silently aliasing to a full-state push; skips the write
// entirely when nothing changed since the last confirmed sync; adds a
// "Tap to retry" button that appears if the sync pill sits on
// "Syncing…" for 60s straight; adds a rolling sync debug log
// (localStorage: rjap_sync_debug_log) for diagnosing future stuck-sync
// reports. fbPushFull() (restore/initial-push/full-overwrite paths) is
// unchanged. Web/PWA clients still running the old always-full-push
// app.js — the original cause of the "stuck syncing forever" report —
// now pick up the current build on next load.
// v664: Vaishnava tab now shows Nakshatra/Yoga/Karana/moon times, acharya days and optional event pictures.
// v663: added the B&C › Vaishnava tab (vedic-panchanga/vaishnava-calendar.js) to CORE_ASSETS.
// v201: bumped cache to force-invalidate stale vedic-panchanga module
// files (panchanga.html/css/js) — ships the "Others" Janmo Tithi & Rashi
// fixes: the header Others button now goes to a saved-profiles list
// instead of opening the calculator directly, each mode (Your Rashi vs
// Others) only shows its own Save CTA, and the button is now
// error-hardened end-to-end (vpOthersButtonClick → vpOthersGoToList →
// vpHoroOpenOther, each catching failures from the one before) so it can
// never silently do nothing even if a Firestore/auth check throws. Web/
// PWA clients that were still running a cached pre-fix panchanga.js —
// which is exactly why the button could appear "unresponsive" even after
// the source files were updated — now pick up the current build on next
// load.
// v197: bumped cache to force-invalidate stale app.js/index.html — ships
// the leaderboard/Ghost Mode fixes (unconditional presence + leaderboard
// doc creation on login, hardened login chain, users/*/data collection-
// group scan in Ghost Mode search, one-click leaderboard backfill). Web/
// PWA clients that were still running a cached pre-fix app.js — and could
// therefore still be hitting old opt-out-deletes-the-doc behavior — now
// pick up the current build on next load.
// v196: bumped cache to force-invalidate stale app.js/index.html — Update
// App now shows an "Open permission settings →" link that jumps straight
// to Android's install-permission screen for this app (via a new method
// on the existing custom PowerPermissions native plugin), instead of just
// describing where to find it in text. Shown after any install attempt
// (success or failure) since MIUI/Xiaomi can silently swallow this
// specific failure — tapping it is a harmless no-op if the install
// actually did work. Requires the native side patch
// (patch_power_permissions.py) applied to android-src/PowerPermissionsPlugin.java.
// v195: bumped cache to force-invalidate stale app.js — extends the v194
// mala start-time fix to survive fully closing and reopening the app, not
// just switching modes within one session. Each jap type's in-progress
// mala timing now persists to its own localStorage key
// (rjap_malaStash_<mode>), checked both when switching modes and on app
// boot (using whichever mode was active when the app was last closed) —
// closes the one edge case v194's changelog flagged as still open.
// v194: bumped cache to force-invalidate stale app.js — fixes History
// showing a falsely-short duration for a mala interrupted by switching
// jap types mid-way (e.g. 93/108 Radha taps, switch to RV, complete an
// RV mala, switch back and finish Radha's last 15). Root cause:
// malaWallStart/_currentMalaStartTs were shared globals instead of
// per-mode, so the other mode's own first-tap reset (or its mala-
// completion reset) wiped the original mode's in-progress start
// timestamp. switchJapMode() now stashes the outgoing mode's timing
// state and restores the incoming mode's, so each jap type keeps its
// own undisturbed mala clock across switches. NOTE: this fix is
// session-only — switching modes, then fully closing and reopening the
// app before switching back, can still lose the stash (only the most-
// recently-active mode's timing persists to localStorage across a
// restart). Worth revisiting if that edge case comes up in practice.
// v193: bumped cache to force-invalidate stale app.js — Update App now
// gives clear guidance (Settings → Apps → RadhaNaam SudhaRasam → "Install
// unknown apps" / MIUI's "Other permissions") when the download succeeds
// but the installer can't be launched — this is almost always a missing
// Android permission, not a bug, and some manufacturers (MIUI/Xiaomi)
// silently block the launch instead of showing any error at all. Also:
// tapping Update again after fixing the permission now reuses the
// already-downloaded APK (tagged by target version) instead of
// re-downloading the full ~137MB every time.
// v192: bumped cache to force-invalidate stale app.js — fixes the Update
// App check showing "No release published yet on GitHub" when it's
// actually a GitHub API rate-limit hit (60 unauthenticated requests/hour,
// shared per network — easy to exhaust during heavy testing). Now caches
// the last known result for 30 min so it doesn't re-hit the API on every
// app open, and falls back to that cached result on a rate-limit/network
// failure instead of showing a misleading "no release" message.
// v191: bumped cache to force-invalidate stale app.js — adds a foreground
// catch-up check for the daily Drive backup, run once on every app open.
// If the chosen backup time already passed today and it hasn't run yet
// (checked via the same bgsync_last_drive_backup_date marker runner.js
// uses), it fires immediately using the live app's own connection —
// covers the case where background/runner.js's periodic wake (Android
// platform minimum ~15min, no exact-alarm option) missed the window
// entirely because the phone was closed/offline at the time.
// v190: bumped cache to force-invalidate stale app.js — fixes Update App
// download failing with a bare "Error downloading file: <url>" message.
// Root cause: a known Capacitor Filesystem bug (ionic-team/capacitor
// #6896, #7108, #1835) where downloadFile() throws ENOENT if its target
// directory (here, the app's own Cache dir) hasn't been created yet by
// Android — common on a fresh install/update before anything else has
// written to Cache. Added recursive:true so it creates the folder
// instead of failing. Also logs the full underlying error object to
// console for easier diagnosis if a future failure has a different cause.
// v189: bumped cache to force-invalidate stale app.js/index.html —
// Update App card now always shows "Installed version: vX.X.X" as a
// persistent line, independent of whether the GitHub update check
// succeeds — works offline or with zero releases published. Also adds a
// friendly "No release published yet on GitHub" message instead of
// silently doing nothing when GitHub returns 404 (e.g. after deleting
// all releases). NOTE: the GitHub *tag* must stay numeric (v1.0.6 etc)
// for the version comparison to keep working — the release *title* can
// be anything (e.g. "MashuTheKingCat 1").
// v188: bumped cache to force-invalidate stale app.js/index.html —
// Settings > Google Drive Backup now has a time picker (device-local)
// under the Daily Auto-Backup toggle. Chosen hour/minute is staged into
// CapacitorKV so background/runner.js (patched separately via
// patch_runner.py — not part of this www bundle) can check "am I within
// ~35 min of the chosen time, and haven't already backed up today?"
// before uploading, instead of just firing on whatever cycle WorkManager
// happens to wake it.
// v187: bumped cache to force-invalidate stale app.js — drops
// @capacitor/file-transfer entirely (its native Android module needs a
// newer Gradle/AGP toolchain than this project has and reliably fails
// to build, even after a full Gradle cache wipe — "Failed to create Jar
// file ... bcprov-jdk18on-1.79.jar"). The Update App download now uses
// @capacitor/filesystem's own downloadFile() instead — already bundled
// in this project, not deprecated until Filesystem v7.1.0 (this project
// is on Capacitor 6), and just as native/CORS-free/disk-direct.
// v186: bumped cache to force-invalidate stale app.js/style.css/index.html —
// the Update App card now turns blue and pulses with a soft glow whenever
// a newer version is actually available (via .update-available class),
// instead of just a thin gold border. Stays in its normal quiet state
// when already up to date or before the check has run.
// v185: bumped cache to force-invalidate stale app.js — fixes "Update
// failed: Failed to fetch" when tapping Update App. Root cause: the app's
// WebView origin isn't CORS-allowed by GitHub's release/API hosts, so
// plain fetch() was blocked before the request left the device. Now uses
// CapacitorHttp.request() for the small version-check JSON call, and the
// dedicated @capacitor/file-transfer plugin for the actual ~137MB APK
// download — both run at the native layer (no CORS), and file-transfer
// writes straight to disk instead of pulling the whole APK through the
// JS bridge as base64 (which risked an OOM crash at that file size).
// Requires: npm install @capacitor-community/file-opener@6 @capacitor/file-transfer
// v184: bumped cache to force-invalidate stale app.js —
// adds automatic "Update available — vX.X.X" detection on app launch:
// compares the installed app's version (Capacitor App.getInfo()) against
// the latest GitHub Release's tag via the GitHub API, and updates the
// Settings card's status line accordingly. Tapping the button still just
// downloads+installs the latest release either way — this only adds the
// "is there something new" indicator, and fails silently (no crash, no
// user-facing error) if offline or run outside the installed app.
// v183: bumped cache to force-invalidate stale app.js/index.html —
// adds an in-app "Update App" card at the top of Settings that downloads
// the latest APK from a GitHub Release via Capacitor Filesystem and hands
// it to the system installer (@capacitor-community/file-opener — see
// setup notes above checkAppUpdate() in app.js). Also fixes autoLoadHistory
// permanently disabling itself after one failed timing race, which could
// leave the History section's From/To fields stuck blank for the rest of
// the session ("Please select both From and To dates" even though a
// preset button looked selected).
// v182: bumped cache to force-invalidate stale style.css — fixes the
// Hit Chaurasi Ji player's prev/next arrows being pushed off-screen
// (and clipped by body{overflow-x:hidden}) on narrow Android phones,
// while showing fine on wider screens like iPad. .hcj-player row is
// now compacted under 480px width, plus a hidden-scrollbar fallback.
// v181: bumped cache to force-invalidate stale app.js/index.html/style.css —
// picks up: dedicated KV-only History section (table column, Period Totals
// card, drill-down) mirroring the existing HK-only history view.
// v180: bumped cache to force-invalidate stale app.js/index.html/style.css —
// picks up: KV mode's persistent tap display (#kvPersist), matching HK's
// stays-until-next-tap behavior instead of only a fading floating text.
// v179: bumped cache to force-invalidate stale app.js/index.html/style.css —
// picks up: 15s idle-pause grace for HK/KV modes, and the white-page
// email-style notification inbox redesign.
// v178: bumped cache to force-invalidate stale app.js/index.html/style.css —
// picks up: notification history inbox + unread badges, the hcj-next-btn/
// hcj-prev-btn visibility fix, and the notification bell in Settings.
// v177: bumped cache to force-invalidate stale app.js/index.html — adds
//  the PERMANENT Gift Ledger: every gift is now also written to its own
//  IndexedDB record + its own Firestore document immediately (no debounce),
//  isolated from the state blob that gets reset on UID change/cold start,
//  so a gift entry can no longer be silently dropped by the sync race.
// v176: bumped cache to force-invalidate stale app.js — picks up:
//  (1) Milestones total-jap fix — nets each jap type (Radha/RV/HK/KV)
//      against its own gift/deduct counter instead of pooling all
//      histories then subtracting only one counter.
//  (2) New Milestones "Consideration" chips (msConsider) — choose which
//      jap types count toward Bhagvat Prapti milestones, any combination.
//  (3) 28 Names milestone rule — contributes 0 while ANY wish (sankalp)
//      is active, since wishes chain continuously; only counts when no
//      wish is active.
//  (4) Community leaderboard breakdown fix — per-type totals now netted
//      against gifts (matching totalJap), plus a "🎁 X gifted" note per
//      type so a small netted count next to a long raw chanting time
//      reads as "gifted most of it" instead of a mismatch.
// v175: bumped cache to force-invalidate stale app.js/index.html — adds
// full Add/Deduct Jap Manually (Today / Other Day / Before This App /
// Name Jap — Lifetime) to the 28 Names Statistics screen, matching the
// main jap section's manual-entry feature.
// v174: bumped cache to force-invalidate stale app.js/index.html/style.css —
// adds the new "Krishnay Vasudevay Haraye Paramatmane" (KV) jap type
// alongside Radha / Radha Vallabh / Hare Krishna, with its own history,
// targets, stats, leaderboard and Firebase sync.
// v173: bumped cache to force-invalidate stale app.js — picks up the
// Firebase sync-hang fix, Brahma Muhurta reminder timing fix, and the
// native Share sheet fix (APK was silently falling back to copy-link
// because navigator.share doesn't exist in Capacitor's WebView).
// v172: bumped cache to force-invalidate stale app.js/index.html/style.css
// after adding Gaudiya/ISKCON top-deity + Acharya/Gurudev jap-display photos
// and fixing the app-boot sequence to call applyBgPhotos() on load.
// v171: re-added FCM background push handling (web/PWA) via
// firebase-messaging-compat, using the same firebaseConfig as app.js.
// Native (APK) push does NOT go through this file — that's handled by
// @capacitor-firebase/messaging directly.
// v169: manifest.json updated — added display_override, real screenshots
// (replaces placeholder icon-512.png screenshot entries)
//
// v156 fixes (vs v154):
//  • Promoted ./vedic-panchanga/panchanga.html, .css, .js to CORE_ASSETS so
//    install BLOCKS on them. Fixes "Vedic Panchanga module failed to load"
//    on first open / after update where the HTML fragment fetch failed
//    before the lazy cache step had completed.
//  • Bumped cache name to invalidate any stale v154 entry that may have
//    cached a failed/empty panchanga.html response.
// ═══════════════════════════════════════════════════════
// v271: bumped cache to force-invalidate stale app.js / index.html — removed the Permanent Gift Record card and its ledger code.
// v264: added Govinda Damodara Stotram (Laghu) under Shree Krishna (flat view + audio gdm_1.mp3).
// v272: bumped cache to force-invalidate stale app.js — live stotrams can use ONE audio.mp3 with per-verse start times (meta.json "marks"); the blue highlight follows the audio.
// v273: bumped cache to force-invalidate stale app.js — timed live stotrams can also play audio-only from a YouTube link (meta.json "youtube").
// v274: bumped cache to force-invalidate stale app.js — fixes YouTube-audio live stotrams not starting (play was gated on an mp3 path).
// v285: bumped cache to force-invalidate stale app.js / stotrams.js — Hit Sfut Vani plays verse-by-verse from one recording (audio/sfv_1.mp3); Priya Ju & Laal Ju Namavali lyrics replaced, flat page with YouTube (default) + offline Maharaj Ji audio (audio/nmb_1.mp3).
// v286: bumped cache to force-invalidate stale app.js / stotrams.js — Radha Vallabh folder re-ordered (Hit Chaurasi, Radha Sudha Nidhi, Sevak Vani with compulsory daily-12-pad badges, Sfut Vani, Yamunashtak, Mangal Gan, Namavali, Bayalis Leela, then Favourite Stotra, Pads); no pāṭh counter there; 'Ju Maharaj' after Hariram Vyas; Bilvamangal Thakur / Mahadev author credits + portraits.
// v292: Hit Chaurasi pad 35 Shuvam plays only via the YouTube link (online only); hcj_shuvam_35.mp3 no longer used.
// v291: Removed Jhoolat Dou Naval Hindolein's own song link; that YouTube clip is now Hit Chaurasi pad 35, Shuvam version.
// v290: Automatic daily pad tracking for Hit Chaurasi (12), Radha Sudha Nidhi (5), Sevak Vani (5): not read / N more to go / ✅.
// v289: Rashikan carousel: added Shri Bilvamangal Thakur (Lilashuk) portrait p085.jpg with Hindi/Bangla biography.
// v288: Stotram folders: counters removed everywhere; Favourite Stotra, Pads shown open in the list; daily ✅ 'read today' tick on compulsory stotrams.
// v287: bumped cache to force-invalidate stale stotrams.js — compulsory badge for Radha Sudha Nidhi & Sevak Vani is now 5 pads daily (with meaning).
// v293: bumped cache to force-invalidate stale app.js / stotrams.js / index.html — pad tracing for Hit Chaurasi, Radha Sudha Nidhi and Sevak Vani (resume on last-read pad, reading time synced to Firebase + leaderboard, included in Export All Data); 'Favourite Stotra, Pads' renamed to Priyo Stotram & Pad Samuh (Hindi/Bangla).
// v294: added Rasik Namavali (Radha Vallabh Sampraday, above Bayalis Leela) with Bengali + Hindi lyrics and YouTube audio
// v295: Rasik Namavali audio link changed
// v296: added Bhakta Namavali (Rasik Dev Ju) below Rasik Namavali; tappable red names with notes
// v297: added Bhaje Vrajaikamandanam (Krishnashtakam) to the Krishna section
// v298: added Kamalapati Ashtakam to the Krishna section
// v299: added Damodarashtakam (word-by-word) to Brahma Madhva Gaudiya Sampraday
// v301: added Ahe Nila Shaila (Bhakta Salabega, Odia; Bangla + Hindi lyrics with meaning, YouTube audio) at the top of S&V → Shree Krishna.
// v417: bumped cache to force-invalidate stale app.js — Drive permission is remembered in Firebase (driveGranted) so new browsers/devices don't ask again.
// v418: bumped cache to force-invalidate stale app.js / index.html — Play-Store build: APK download/updater removed, Delete My Account added.
// v420 (Play build + dev email): bumped cache to force-invalidate stale app.js — Play build cleanup (install-permission helper disabled).
// v421: audio/ folder no longer bundled in the Android app; installed app streams it from the website.
// v422: bumped cache to force-invalidate stale app.js / style.css / index.html — Haridashi Sampraday (Radha + Kunj Vihari / Sri Haridas, own Deity/Guru/Acharya photos, own lifetime target); Nimbark Deity/Guru/Acharya jap-display photos + Yugal mantra animation now matches Hare Krishna; reopened wishes no longer stay paused.
// v532: Update box shows live download % + MB, one-tap install. v531: Settings Update/Refresh buttons reworked (side-by-side, golden pulsing update icon; PWA "Refresh and Update (vN)" + "Refresh Now" modal button).
// v583: Auto Drive Backup — collapsible card (ON/OFF only when collapsed), state + time synced in cloud and JSON, default time 12:00 AM, no same-day backup when the chosen time already passed, "Turn on Auto Backup" popup after sign-in.
// v584: Auto Drive Backup — a session file is uploaded only when new jap was done.
// v585: Auto Drive Backup — compare jap numbers (order-independent) before uploading a session file.
// v586: Auto Drive Backup — daily backup skipped when nothing changed since the last daily backup.
// v587: Backup List — Back button without reloading, detailed backup info.
// v588: Auto Drive Backup — newest daily/session backup shared between devices (card + skip checks).
// v617: Tulasi Arati — YouTube audio added; Shikshashtakam moved above Gopi Geet (Brahma Madhva Gaudiya Sampraday)
// v618: Stotram cards simplified (one row: version chip + read tick + Open; 'add my own' inside the chip menu); reader-header 🎧 button removed
// v619: Version capsule small + 🎧➕ when no audio; every own link/file offers Audio/Video (files auto-detected); auto-plays the chosen version on open
// v620: own YouTube links (audio + video) and Gopi Geet video are pre-loaded on the list so they start by themselves on Open
// v621: Tulasi Arati audio starts at 0:33
// v622: stotram with built-in audio shows capsule with 'Original' + version count, so it can be re-selected after adding own links
// v623: built-in audio bar hidden while the reader's own video plays (returns when the video is closed)
const CACHE = 'radha-jap-v802';
// Deity photos live in their own cache so they survive every app update (viewed once = offline forever).
const DEITY_CACHE = 'radha-jap-deities-v1';

// ── FCM background push (web/PWA only — no effect inside the Capacitor
// APK, which never registers this SW for messaging). Wrapped in try/catch
// because importScripts throws on browsers with no network at SW-install
// time; background push just won't be available there, nothing else breaks. ──
try {
  importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');
  firebase.initializeApp({
    apiKey: "AIzaSyCvvXEdsJjXpTbITE2HuyYFnPZfZIkxVWA",
    authDomain: "guru-kripahi-kevalam-108.firebaseapp.com",
    projectId: "guru-kripahi-kevalam-108",
    storageBucket: "guru-kripahi-kevalam-108.firebasestorage.app",
    messagingSenderId: "368485403238",
    appId: "1:368485403238:web:a3ab5c1427ad0c40fffba7",
  });
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const n = payload.notification || {};
    const opts = {
      body: n.body || "",
      icon: './notif-icon.png',
      badge: './notif-icon.png',
    };
    const mid = payload.fcmMessageId || (payload.data && payload.data["google.message_id"]);
    if (payload.data && payload.data.pid) opts.tag = "s:" + payload.data.pid;   // id the server kept this push under
    else if (mid) opts.tag = "p:" + mid;   // unique id → the app can list it in 🔔 without duplicates
    self.registration.showNotification(n.title || "RadhaNaam SudhaRasam", opts);
  });
  // Tapping a push: bring the app forward and tell it the message was opened (→ marked read in 🔔)
  self.addEventListener('notificationclick', (event) => {
    const n = event.notification;
    n.close();
    event.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
        const msg = { type: 'rjap-notif-click', title: n.title, body: n.body, tag: n.tag || '', timestamp: n.timestamp || Date.now() };
        for (const c of list) { try { c.postMessage(msg); } catch (_e) {} }
        for (const c of list) { if ('focus' in c) return c.focus(); }
        return self.clients.openWindow ? self.clients.openWindow('./') : null;
      })
    );
  });
} catch (e) {
  console.warn('FCM background messaging not available in this SW context:', e);
}

// Core assets — install BLOCKS on these. Anything the first paint needs
// must live here, otherwise users see a network round-trip on first open.
const CORE_ASSETS = [
  './',
  './index.html',
  './404.html',
  './style.css',
  './app.js',
  './bhagavatam.js',
  './sanjeevani.js',
  './sb-ebook.js',
  './bvp-ebook.js',
  './cover-bvp-gp.webp',
  './cover-bvp-hd.webp',
  './cover-bhagavatam.jpg',
  './cover-bhagavat-gp.webp',
  './cover-gita.jpg',
  './cover-mahapuran-hd.webp',
  './cover-sanjivani-hd.webp',
  './cover-sanjivani-bn-hd.webp',
  './cover-namahatta.jpg',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './notif-icon.png',
  // Promoted in v154 — these are visible on first paint:
  './guru.jpg',
  './radha-coin.png',
  './bhagavadik-bank.png',
  './gurudev/1.png',
  './radha_vallabh/1.png',
  './hitju_maharaj/1.png',
  // Promoted in v155 — Vedic Panchanga module (was failing to load on first
  // open because the fragment fetch raced ahead of the lazy cache step).
  './vedic-panchanga/panchanga.html',
  './vedic-panchanga/panchanga.css',
  './vedic-panchanga/panchanga.js',
  './vedic-panchanga/ekadashi.js',
  './vedic-panchanga/ekadashi-mahatmya.js',
  './vedic-panchanga/ekadashi-katha-hi.js',
  './vedic-panchanga/ekadashi-katha-bn.js',
  './vedic-panchanga/vaishnava-calendar.js',
  './vedic-panchanga/vc-short-names.js',
  './tab-icons/tab-icons.js',
  './tab-icons/kalangi.png',
  './tab-icons/vlb.webp?v=1',
  './tab-icons/vj.webp?v=1',
  './tab-icons/v28.webp?v=1',
  './tab-icons/vst.webp?v=1',
  './tab-icons/vb.webp?v=1',
  './tab-icons/vms.webp?v=1',
  './tab-icons/vs.webp?v=1',
  './tab-icons/vset.webp?v=1',
  './tab-icons/vb-2.webp?v=1',
  './tab-icons/vms-2.webp?v=1',
  './tab-icons/vms-3.webp?v=2',
  './vedic-panchanga/vaishnava-images.js',
];

// Large / optional local assets — cached in background, not blocking install
const LAZY_LOCAL_ASSETS = [
  './style-stotram.css',
  './stotrams.js',
  './hcj-langs.js',
  './hcp-langs.js',
  './rsn-langs.js',
  './dna-text.js',
  './dna-padma.js',
  './sva-text.js',
  './panchangData.js',
  './gurudev/2.png',
  './Panchojanno%20Shankya.mp3',
  './audio/radha_naam_chant.mp3',
  './audio/radha_naam_track_1.mp3',
  './audio/radha_naam_track_3.mp3',
  './audio/28name_0.mp3',
  './audio/radha_vallabh_shri_harivansh.mp3',
  './audio/krishnay_vasudevay.mp3',
  './audio/kaam_vijay.mp3',
  // Rasik Jan o Bhakta Jan carousel (79 portraits) — added v219.
  './rashikan/p000.jpg',
  './rashikan/p001.jpg',
  './rashikan/p002.jpg',
  './rashikan/p003.jpg',
  './rashikan/p004.jpg',
  './rashikan/p005.jpg',
  './rashikan/p006.jpg',
  './rashikan/p007.jpg',
  './rashikan/p008.jpg',
  './rashikan/p009.jpg',
  './rashikan/p010.jpg',
  './rashikan/p011.jpg',
  './rashikan/p012.jpg',
  './rashikan/p013.jpg',
  './rashikan/p014.jpg',
  './rashikan/p015.jpg',
  './rashikan/p016.jpg',
  './rashikan/p017.jpg',
  './rashikan/p018.jpg',
  './rashikan/p019.jpg',
  './rashikan/p020.jpg',
  './rashikan/p021.jpg',
  './rashikan/p022.jpg',
  './rashikan/p023.jpg',
  './rashikan/p024.jpg',
  './rashikan/p025.jpg',
  './rashikan/p026.jpg',
  './rashikan/p027.jpg',
  './rashikan/p028.jpg',
  './rashikan/p029.jpg',
  './rashikan/p030.jpg',
  './rashikan/p031.jpg',
  './rashikan/p032.jpg',
  './rashikan/p033.jpg',
  './rashikan/p034.jpg',
  './rashikan/p035.jpg',
  './rashikan/p036.jpg',
  './rashikan/p037.jpg',
  './rashikan/p038.jpg',
  './rashikan/p039.jpg',
  './rashikan/p040.jpg',
  './rashikan/p041.jpg',
  './rashikan/p042.jpg',
  './rashikan/p043.jpg',
  './rashikan/p044.jpg',
  './rashikan/p045.jpg',
  './rashikan/p046.jpg',
  './rashikan/p047.jpg',
  './rashikan/p048.jpg',
  './rashikan/p049.jpg',
  './rashikan/p050.jpg',
  './rashikan/p051.jpg',
  './rashikan/p052.jpg',
  './rashikan/p053.jpg',
  './rashikan/p054.jpg',
  './rashikan/p055.jpg',
  './rashikan/p056.jpg',
  './rashikan/p057.jpg',
  './rashikan/p058.jpg',
  './rashikan/p059.jpg',
  './rashikan/p060.jpg',
  './rashikan/p061.jpg',
  './rashikan/p062.jpg',
  './rashikan/p063.jpg',
  './rashikan/p064.jpg',
  './rashikan/p065.jpg',
  './rashikan/p066.jpg',
  './rashikan/p067.jpg',
  './rashikan/p068.jpg',
  './rashikan/p069.jpg',
  './rashikan/p070.jpg',
  './rashikan/p071.jpg',
  './rashikan/p072.jpg',
  './rashikan/p073.jpg',
  './rashikan/p074.jpg',
  './rashikan/p075.jpg',
  './rashikan/p076.jpg',
  './rashikan/p077.jpg',
  './rashikan/p078.jpg',
  './rashikan/p080.JPG',
  './rashikan/p081.jpg',
  './rashikan/p082.jpg',
  './rashikan/p083.jpg',
  './rashikan/p084.jpg',
  './rashikan/p085.jpg',
  './rashikan/p086.jpg',
];

const EXTERNAL_ASSETS = [
  'https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore-compat.js',
  'https://fonts.googleapis.com/css2?family=Tiro+Devanagari+Hindi&family=Hind+Siliguri:wght@400;600;700&family=Cinzel+Decorative:wght@400;700&family=EB+Garamond:wght@400;600&family=Inter:wght@300;400;500;600&family=Noto+Sans+Devanagari:wght@400;700&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap',
  'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js',
];

const BYPASS = [
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'firebaseinstallations.googleapis.com',
  'firebase.googleapis.com',
  'firebaseio.com',
  'oauth2.googleapis.com',
  'accounts.google.com',
];

const BYPASS_PREFIXES = [
  'https://api.prokerala.com',
  'https://astronomy-engine',
];

function withinScopePath(pathname) {
  const scopePath = new URL(self.registration.scope).pathname;
  return pathname.startsWith(scopePath) ? pathname.slice(scopePath.length) : null;
}

function toLocalCacheKey(requestOrUrl) {
  const raw = typeof requestOrUrl === 'string' ? requestOrUrl : requestOrUrl.url;
  const url = new URL(raw, self.location.origin);
  if (url.origin !== self.location.origin) return null;
  let relativePath = withinScopePath(url.pathname);
  if (relativePath == null) return null;
  if (!relativePath || relativePath === '/') return './index.html';
  if (relativePath.startsWith('/')) relativePath = relativePath.slice(1);
  return `./${relativePath}`;
}

function fetchWithTimeout(request, options, ms) {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), ms);
  return fetch(request, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(tid));
}

async function cacheLocalAsset(cache, asset) {
  try {
    const response = await fetchWithTimeout(asset, { cache: 'reload' }, 8000);
    if (response && response.ok) await cache.put(asset, response.clone());
  } catch (_) {}
}

async function cacheExternalAsset(cache, url) {
  try {
    const response = await fetchWithTimeout(url, { cache: 'reload', mode: 'no-cors' }, 8000);
    if (response && (response.ok || response.type === 'opaque')) await cache.put(url, response.clone());
  } catch (_) {}
}

async function storeResponse(cacheKey, response) {
  if (!response || (!response.ok && response.type !== 'opaque')) return;
  try {
    const cache = await caches.open(CACHE);
    await cache.put(cacheKey, response.clone());
  } catch (_) {}
}

// Network-first with a soft timeout. After `ms` we serve the cached copy if there is one (and let the
// request keep running in the background to refresh the cache). If there is NOTHING cached yet we keep
// waiting for the network instead of failing — an aborted request here is what used to leave the page
// without CSS/JS on slow connections.
async function networkFirstSoft(event, request, cacheKey, ms) {
  const netPromise = fetch(request, { cache: 'no-cache' }).then((res) => {
    if (res && res.ok) storeResponse(cacheKey, res.clone()).catch(() => {});
    return res;
  });
  netPromise.catch(() => {});                 // never an unhandled rejection
  try { event.waitUntil(netPromise.catch(() => {})); } catch (_) {}
  const TIMEOUT = Symbol('timeout');
  try {
    const first = await Promise.race([netPromise, new Promise((r) => setTimeout(() => r(TIMEOUT), ms))]);
    if (first !== TIMEOUT) {
      if (first && first.ok) return first;
      const cached = await caches.match(cacheKey);
      return cached || first;
    }
    const cached = await caches.match(cacheKey);
    if (cached) return cached;                // slow network + have a copy → instant
    return await netPromise;                  // slow network + nothing cached → wait, don't fail
  } catch (_) {
    const cached = await caches.match(cacheKey);
    return cached || new Response('Offline', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
}

// ── INSTALL: block on CORE (incl. above-the-fold images); lazy + external in background ──
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(CORE_ASSETS.map((asset) => cacheLocalAsset(cache, asset)));
    Promise.allSettled(LAZY_LOCAL_ASSETS.map((asset) => cacheLocalAsset(cache, asset)));
    Promise.allSettled(EXTERNAL_ASSETS.map((asset) => cacheExternalAsset(cache, asset)));
  })());
});

// ── ACTIVATE: delete old caches, then claim open clients and self-heal an
// empty/partial cache (see below). ──
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const oldKeys = keys.filter((key) => key !== CACHE && key !== DEITY_CACHE && key !== 'bhagavatam-v1');
    await Promise.all(oldKeys.map((key) => caches.delete(key)));

    // v212 offline fix: claim currently-open clients immediately instead of
    // waiting for the next navigation. The old comment here said this was
    // removed to avoid a mid-session "takeover flicker" — but that flicker
    // was actually caused by app.js's old location.reload() on
    // controllerchange (removed back in v154), not by claim() itself.
    // Claiming now means: if this is the very FIRST activation (fresh
    // install, no prior SW), the current session is covered by an active
    // SW right away instead of only from the next cold app-open onward —
    // closing the exact gap where "open once online, immediately go
    // offline and relaunch" could still hit the browser's native offline
    // page instead of this SW's own cached shell.
    await self.clients.claim();

    // Self-heal: if CORE_ASSETS somehow failed to cache during install
    // (e.g. install ran on a flaky connection — cacheLocalAsset() swallows
    // its own errors so install() always "succeeds" even with an empty
    // cache), retry them now. Cheap no-op if everything's already cached.
    try {
      const cache = await caches.open(CACHE);
      const missing = [];
      for (const asset of CORE_ASSETS) {
        if (!(await cache.match(asset))) missing.push(asset);
      }
      if (missing.length) {
        console.warn('[SW] self-heal: re-caching', missing.length, 'missing core asset(s)');
        await Promise.allSettled(missing.map((asset) => cacheLocalAsset(cache, asset)));
      }
    } catch (_) {}

    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    clients.forEach((client) => client.postMessage({ type: 'SW_UPDATED', version: CACHE }));
  })());
});

// ── FETCH ──
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Bhagavatam PDFs and the PDF reader are cached by bhagavatam.js itself.
  if (url.href.indexOf('/radhanamejapcounter-svg/mass-downloader/') >= 0 || url.href.indexOf('/ajax/libs/pdf.js/') >= 0) return;
  if (BYPASS.some((host) => url.href.includes(host))) return;
  if (BYPASS_PREFIXES.some((prefix) => url.href.startsWith(prefix))) return;
  if (url.pathname.indexOf('/stotram-live/') >= 0) return;
  if (url.pathname.indexOf('/email-signin.html') >= 0) return;   // standalone sign-in code page: always straight from the network

  // ── Navigation requests (page load) ──
  // v154: NETWORK-FIRST with 2s timeout. Fixes "old HTML + new app.js" mismatch.
  // - If network responds within 2s, use it and update cache.
  // - If network is slow/offline, serve cached index.html.
  if (event.request.mode === 'navigate') {
    event.respondWith(networkFirstSoft(event, event.request, './index.html', 2000));
    return;
  }

  // -- Divine Darshan deity photos read live from the deployed site (Android app) --
  // Keeps viewed photos for offline use. Falls back to a plain network load if the CORS fetch fails.
  if (url.origin === 'https://radharadharadha.vercel.app' && url.origin !== self.location.origin &&
      url.pathname.indexOf('/deities/') >= 0 && !url.search && /\.(jpe?g|png|webp|gif|avif)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(DEITY_CACHE);
      const cached = await cache.match(url.href);
      const net = fetch(url.href, { mode: 'cors' }).then((res) => {
        if (res && res.ok && res.status === 200) cache.put(url.href, res.clone()).catch(() => {});
        return res;
      }).catch(() => null);
      if (cached) { event.waitUntil(net); return cached; }
      // v526: nothing cached yet -> do not hang on a dead connection (a missing .jpg probe
      // used to wait on the network twice before the app could try the .png).
      const slow = Symbol('slow');
      const res = await Promise.race([net, new Promise((r) => setTimeout(() => r(slow), 4000))]);
      if (res && res !== slow) return res;
      if (res !== slow) { try { return await fetchWithTimeout(event.request, {}, 4000); } catch (_e) {} }
      return new Response('Offline', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    })());
    return;
  }

  // -- Divine Darshan deity files --
  // Photos: stale-while-revalidate into DEITY_CACHE (big files, so no 2.5s network timeout).
  // Anything else under /deities/ (audio.mp3, list.txt) goes straight to the network/browser.
  if (url.origin === self.location.origin && url.pathname.indexOf('/deities/') >= 0) {
    if (!/\.(jpe?g|png|webp|gif|avif)$/i.test(url.pathname)) return;
    event.respondWith((async () => {
      const cache = await caches.open(DEITY_CACHE);
      const cached = await cache.match(event.request);
      const net = fetch(event.request).then((res) => {
        if (res && res.ok && res.status === 200) cache.put(event.request, res.clone()).catch(() => {});
        return res;
      }).catch(() => null);
      if (cached) { event.waitUntil(net); return cached; }
      const res = await net;
      return res || new Response('Offline', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    })());
    return;
  }

  const localCacheKey = toLocalCacheKey(event.request);
  if (localCacheKey) {
    // Local assets: NETWORK-FIRST with a 2.5s timeout — same pattern as
    // navigation above. On a normal open with a working connection this
    // always fetches the current deployed file, so a code change shows up
    // the very next time the app is opened. Falls back to whatever's
    // cached only if the network is slow/unavailable, so offline use is
    // unaffected.
    event.respondWith(networkFirstSoft(event, event.request, localCacheKey, 2500));
    return;
  }

  // External assets (fonts, CDN): cache-first, fallback to network
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetchWithTimeout(event.request, {}, 8000);
      await storeResponse(event.request, response);
      return response;
    } catch (_) {
      return new Response('Offline', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// v641: Reordered Brahma–Madhva–Gaudiya stotram list; ISKCON items grouped at the bottom.
