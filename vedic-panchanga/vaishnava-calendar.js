/* ══════════════════════════════════════════════════════════════
   Vaishnava Calendar — B&C › Vaishnava tab
   Self-contained: injects its own markup + CSS into #vaishnava-mount.
   • Sun/Moon theory is the SAME code as ekadashi.js / panchanga.js, so
     tithi times match the Vedic Panchanga and Ekadashi tabs exactly.
   • Sunrise/sunset: SunCalc (vendor/suncalc.js).
   • Location: the app's GPS cache (window._appLat/_appLng or
     localStorage rjap_lastLat/rjap_lastLng); default Dhaka.
   • Ekadashi fast / parana days are taken from the Ekadashi engine
     (window._ekEngine, Vaishnava rules) so both tabs always agree.
   • Festival days follow the Gaudiya Vaishnava lunar dates, using the
     tithi at the moment each festival is observed (sunrise / midday /
     sunset / midnight).  Gaurabda year + Gaudiya masa names shown.
   Public hooks: window.vcActivate(), window.vcDeactivate(), window.vcRefresh()
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // ── Astronomy: same formulas as ekadashi.js / panchanga.js ──
  function toRad(d) { return d * Math.PI / 180; }
  function norm(d) { let x = d % 360; return x < 0 ? x + 360 : x; }
  function dateToJD(date) {
    const Y = date.getUTCFullYear(), M = date.getUTCMonth() + 1;
    const day = date.getUTCDate() + date.getUTCHours() / 24 + date.getUTCMinutes() / 1440 + date.getUTCSeconds() / 86400;
    let y = Y, m = M; if (m <= 2) { y--; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
  }
  function jdToDate(jd) { return new Date((jd - 2440587.5) * 86400000); }
  function lahiriAyanamsa(jd) { return 23.85358 + 0.013597 * (jd - 2451545.0) / 365.25; }
  function sunLong(jd) {
    const T = (jd - 2451545) / 36525;
    const L = 280.46646 + 36000.76983 * T + .0003032 * T * T;
    const M = norm(357.52911 + 35999.05029 * T - .0001537 * T * T), Mr = toRad(M);
    const C = (1.914602 - .004817 * T - .000014 * T * T) * Math.sin(Mr) + (0.019993 - .000101 * T) * Math.sin(2 * Mr) + .000289 * Math.sin(3 * Mr);
    return norm(L + C);
  }
  function sunLongSid(jd) { return norm(sunLong(jd) - lahiriAyanamsa(jd)); }
  function moonLong(jd) {
    const T = (jd - 2451545) / 36525;
    const L = norm(218.3164477 + 481267.88123421 * T - .0015786 * T * T + T * T * T / 538841 - T * T * T * T / 65194000);
    const M = norm(357.5291092 + 35999.0502909 * T - .0001536 * T * T + T * T * T / 24490000);
    const Mp = norm(134.9633964 + 477198.8675055 * T + .0087414 * T * T + T * T * T / 69699 - T * T * T * T / 14712000);
    const F = norm(93.292095 + 483202.0175233 * T - .0036539 * T * T - T * T * T / 3526000 + T * T * T * T / 863310000);
    const D = norm(297.8501921 + 445267.1114034 * T - .0018819 * T * T + T * T * T / 545868 - T * T * T * T / 113065000);
    const A1 = toRad(norm(119.75 + 131.849 * T)), A2 = toRad(norm(53.09 + 479264.29 * T));
    const Mr2 = toRad(M), Mpr = toRad(Mp), Fr = toRad(F), Dr = toRad(D), L0r = toRad(L);
    let s = 0;
    s += 6288774 * Math.sin(Mpr); s += 1274027 * Math.sin(2 * Dr - Mpr); s += 658314 * Math.sin(2 * Dr);
    s += 213618 * Math.sin(2 * Mpr); s -= 185116 * Math.sin(Mr2); s -= 114332 * Math.sin(2 * Fr);
    s += 58793 * Math.sin(2 * Dr - 2 * Mpr); s += 57066 * Math.sin(2 * Dr - Mr2 - Mpr); s += 53322 * Math.sin(2 * Dr + Mpr);
    s += 45758 * Math.sin(2 * Dr - Mr2); s -= 40923 * Math.sin(Mr2 - Mpr); s -= 34720 * Math.sin(Dr);
    s -= 30383 * Math.sin(Mr2 + Mpr); s += 15327 * Math.sin(2 * Dr - 2 * Fr); s -= 12528 * Math.sin(Mpr + 2 * Fr);
    s += 10980 * Math.sin(Mpr - 2 * Fr); s += 10675 * Math.sin(4 * Dr - Mpr); s += 10034 * Math.sin(3 * Mpr);
    s += 8548 * Math.sin(4 * Dr - 2 * Mpr); s -= 7888 * Math.sin(2 * Dr + Mr2 - Mpr); s -= 6766 * Math.sin(2 * Dr + Mr2);
    s -= 5163 * Math.sin(Dr - Mpr); s += 4987 * Math.sin(Dr + Mr2); s += 4036 * Math.sin(2 * Dr - Mr2 + Mpr);
    s += 3994 * Math.sin(2 * Dr + 2 * Mpr); s += 3861 * Math.sin(4 * Dr); s += 3665 * Math.sin(2 * Dr - 3 * Mpr);
    s -= 2689 * Math.sin(Mr2 - 2 * Mpr); s -= 2602 * Math.sin(2 * Dr - Mpr + 2 * Fr);
    s += 2390 * Math.sin(2 * Dr - Mr2 - 2 * Mpr); s -= 2348 * Math.sin(Dr + Mpr); s += 2236 * Math.sin(2 * Dr - 2 * Mr2);
    s -= 2120 * Math.sin(Mr2 + 2 * Mpr); s -= 2069 * Math.sin(2 * Mr2); s += 2048 * Math.sin(2 * Dr - 2 * Mr2 - Mpr);
    s -= 1773 * Math.sin(2 * Dr + Mpr - 2 * Fr); s -= 1595 * Math.sin(2 * Dr + 2 * Fr); s += 1215 * Math.sin(4 * Dr - Mr2 - Mpr);
    s -= 1110 * Math.sin(2 * Mpr + 2 * Fr);
    s += 3958 * Math.sin(A1); s += 1962 * Math.sin(L0r - Fr); s += 318 * Math.sin(A2);
    return norm(L + s / 1000000);
  }
  function findElong(jdS, jdE, target) {
    let lo = jdS, hi = jdE;
    for (let i = 0; i < 52; i++) { const m = (lo + hi) / 2; const d = norm(norm(moonLong(m) - sunLong(m)) - target); d < 180 ? hi = m : lo = m; }
    return (lo + hi) / 2;
  }
  const SYN = 12.1907;
  function elong(jd) { return norm(moonLong(jd) - sunLong(jd)); }
  function crossing(fromJD, target) {
    const delta = norm(target - elong(fromJD));
    const g = fromJD + delta / SYN;
    return findElong(g - 2.5, g + 2.5, target);
  }
  // Amanta lunar month (0 = Chaitra … 11 = Phalguna) + adhika flag
  function lunarMonth(jd) {
    const e = elong(jd);
    const g0 = jd - e / SYN, g1 = jd + (360 - e) / SYN;
    const nm0 = findElong(g0 - 2.5, g0 + 2.5, 0);
    const nm1 = findElong(g1 - 2.5, g1 + 2.5, 0);
    const r0 = Math.floor(sunLongSid(nm0) / 30) % 12;
    const r1 = Math.floor(sunLongSid(nm1) / 30) % 12;
    return { month: (r0 + 1) % 12, adhika: r0 === r1 };
  }
  const tithiOrd = jd => Math.floor(elong(jd) / 12);   // 0..29 (0 = Shukla Pratipada, 14 = Purnima, 29 = Amavasya)
  const NSPAN = 360 / 27;
  const moonSid = jd => norm(moonLong(jd) - lahiriAyanamsa(jd));
  const nakIdx = jd => Math.floor(moonSid(jd) / NSPAN) % 27;
  const yogaIdx = jd => Math.floor(norm(sunLongSid(jd) + moonSid(jd)) / NSPAN) % 27;
  function karanaIdx(jd) {                         // 0..10 → index into the 11 karana names
    const k = Math.floor(elong(jd) / 6);           // 0..59 half-tithis
    if (k === 0) return 0;                         // Kimstughna
    if (k >= 57) return k - 49;                    // Shakuni, Chatushpada, Naga
    return 1 + ((k - 1) % 7);                      // Bava … Vishti (repeating)
  }

  // ── Per-day data (sunrise tithi, lunar month) ──
  const dayCache = new Map();
  function dayData(noon, lat, lng) {
    const key = noon.getFullYear() + '-' + noon.getMonth() + '-' + noon.getDate() + '|' + lat.toFixed(3) + '|' + lng.toFixed(3);
    if (dayCache.has(key)) return dayCache.get(key);
    const t = SunCalc.getTimes(noon, lat, lng);
    let sr = t.sunrise, ss = t.sunset;
    if (!sr || isNaN(+sr)) sr = new Date(+noon - 6 * 3600e3);
    if (!ss || isNaN(+ss)) ss = new Date(+noon + 6 * 3600e3);
    const o = { date: noon, srD: sr, ssD: ss, sr: dateToJD(sr), ss: dateToJD(ss) };
    o.T = tithiOrd(o.sr); o.nk = nakIdx(o.sr); o.yg = yogaIdx(o.sr); o.kr = karanaIdx(o.sr);
    const lm = lunarMonth(o.sr); o.m = lm.month; o.adh = lm.adhika;
    if (dayCache.size > 500) dayCache.clear();
    dayCache.set(key, o);
    return o;
  }

  // ── Names ──
  const GMASA = {
    en: ['Vishnu', 'Madhusudana', 'Trivikrama', 'Vamana', 'Sridhara', 'Hrishikesha', 'Padmanabha', 'Damodara', 'Keshava', 'Narayana', 'Madhava', 'Govinda'],
    hi: ['विष्णु', 'मधुसूदन', 'त्रिविक्रम', 'वामन', 'श्रीधर', 'हृषीकेश', 'पद्मनाभ', 'दामोदर', 'केशव', 'नारायण', 'माधव', 'गोविन्द'],
    bn: ['বিষ্ণু', 'মধুসূদন', 'ত্রিবিক্রম', 'বামন', 'শ্রীধর', 'হৃষীকেশ', 'পদ্মনাভ', 'দামোদর', 'কেশব', 'নারায়ণ', 'মাধব', 'গোবিন্দ']
  };
  const LMASA = {
    en: ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashvin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'],
    hi: ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'],
    bn: ['চৈত্র', 'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন']
  };
  const TNL = {
    en: ['Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Amavasya'],
    hi: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा', 'अमावस्या'],
    bn: ['প্রতিপদ', 'দ্বিতীয়া', 'তৃতীয়া', 'চতুর্থী', 'পঞ্চমী', 'ষষ্ঠী', 'সপ্তমী', 'অষ্টমী', 'নবমী', 'দশমী', 'একাদশী', 'দ্বাদশী', 'ত্রয়োদশী', 'চতুর্দশী', 'পূর্ণিমা', 'অমাবস্যা']
  };
  const NAKL = {
    en: ['Ashvini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Svati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishtha', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'],
    hi: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वा भाद्रपद', 'उत्तरा भाद्रपद', 'रेवती'],
    bn: ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা', 'মঘা', 'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা', 'মূলা', 'পূর্বাষাঢ়া', 'উত্তরাষাঢ়া', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী']
  };
  const YOGAL = {
    en: ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'],
    hi: ['विष्कम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'ऐन्द्र', 'वैधृति'],
    bn: ['বিষ্কম্ভ', 'প্রীতি', 'আয়ুষ্মান', 'সৌভাগ্য', 'শোভন', 'অতিগণ্ড', 'সুকর্মা', 'ধৃতি', 'শূল', 'গণ্ড', 'বৃদ্ধি', 'ধ্রুব', 'ব্যাঘাত', 'হর্ষণ', 'বজ্র', 'সিদ্ধি', 'ব্যতীপাত', 'বরীয়ান', 'পরিঘ', 'শিব', 'সিদ্ধ', 'সাধ্য', 'শুভ', 'শুক্ল', 'ব্রহ্ম', 'ঐন্দ্র', 'বৈধৃতি']
  };
  const KARL = {
    en: ['Kimstughna', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga'],
    hi: ['किंस्तुघ्न', 'बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि', 'शकुनि', 'चतुष्पद', 'नाग'],
    bn: ['কিংস্তুঘ্ন', 'বব', 'বালব', 'কৌলব', 'তৈতিল', 'গর', 'বণিজ', 'বিষ্টি', 'শকুনি', 'চতুষ্পদ', 'নাগ']
  };
  const PAKSHA = { en: ['Shukla', 'Krishna'], hi: ['शुक्ल', 'कृष्ण'], bn: ['শুক্ল', 'কৃষ্ণ'] };
  const T = {
    en: { title: 'Vaishnava Calendar', tithi: 'Tithi', nak: 'Nakshatra', yoga: 'Yoga', karana: 'Karana', brahma: 'Brahma Muhurta', noon: 'Noon', moon: 'Moonrise / Moonset', today: 'Today', sunrise: 'Sunrise', sunset: 'Sunset', till: 'until', masa: 'Masa', gaurabda: 'Gaurabda', adhika: 'Adhika', events: 'This month', none: 'No festivals this month', ekFast: 'Ekadashi fast', parana: 'Parana (break fast)', pFrom: 'from', pTo: 'to', pAfter: 'after sunrise', lgFest: 'Festival', lgEk: 'Ekadashi fast', lgPar: 'Parana', gpsOff: ' (default Dhaka — enable GPS in Settings for your local sunrise)', foot: 'Tithis are taken at local sunrise. Each festival uses the tithi at its own observance time (sunrise, midday, sunset or midnight). Ekadashi fast and parana follow the Vaishnava rules of the Ekadashi tab. Please confirm important dates with your local temple.' },
    hi: { title: 'वैष्णव कैलेंडर', tithi: 'तिथि', nak: 'नक्षत्र', yoga: 'योग', karana: 'करण', brahma: 'ब्रह्म मुहूर्त', noon: 'मध्याह्न', moon: 'चन्द्रोदय / चन्द्रास्त', today: 'आज', sunrise: 'सूर्योदय', sunset: 'सूर्यास्त', till: 'तक', masa: 'मास', gaurabda: 'गौराब्द', adhika: 'अधिक', events: 'इस माह के पर्व', none: 'इस माह में कोई पर्व नहीं', ekFast: 'एकादशी व्रत', parana: 'पारण', pFrom: 'से', pTo: 'तक', pAfter: 'सूर्योदय के बाद', lgFest: 'पर्व', lgEk: 'एकादशी व्रत', lgPar: 'पारण', gpsOff: ' (डिफ़ॉल्ट ढाका — स्थानीय सूर्योदय के लिए सेटिंग्स में GPS चालू करें)', foot: 'तिथि स्थानीय सूर्योदय के अनुसार ली गई है। हर पर्व अपने निर्धारित समय (सूर्योदय, मध्याह्न, सूर्यास्त या मध्यरात्रि) की तिथि से तय होता है। एकादशी व्रत व पारण एकादशी टैब के वैष्णव नियमों से हैं। महत्वपूर्ण तिथियाँ अपने स्थानीय मंदिर से मिला लें।' },
    bn: { title: 'বৈষ্ণব ক্যালেন্ডার', tithi: 'তিথি', nak: 'নক্ষত্র', yoga: 'যোগ', karana: 'করণ', brahma: 'ব্রাহ্ম মুহূর্ত', noon: 'মধ্যাহ্ন', moon: 'চন্দ্রোদয় / চন্দ্রাস্ত', today: 'আজ', sunrise: 'সূর্যোদয়', sunset: 'সূর্যাস্ত', till: 'পর্যন্ত', masa: 'মাস', gaurabda: 'গৌরাব্দ', adhika: 'অধিক', events: 'এই মাসের উৎসব', none: 'এই মাসে কোনো উৎসব নেই', ekFast: 'একাদশী ব্রত', parana: 'পারণ', pFrom: 'থেকে', pTo: 'পর্যন্ত', pAfter: 'সূর্যোদয়ের পর', lgFest: 'উৎসব', lgEk: 'একাদশী ব্রত', lgPar: 'পারণ', gpsOff: ' (ডিফল্ট ঢাকা — স্থানীয় সূর্যোদয়ের জন্য সেটিংসে GPS চালু করুন)', foot: 'তিথি স্থানীয় সূর্যোদয় অনুযায়ী ধরা হয়েছে। প্রতিটি উৎসব তার নির্দিষ্ট সময়ের (সূর্যোদয়, মধ্যাহ্ন, সূর্যাস্ত বা মধ্যরাত্রি) তিথি অনুসারে নির্ধারিত। একাদশী ব্রত ও পারণ একাদশী ট্যাবের বৈষ্ণব নিয়ম অনুযায়ী। গুরুত্বপূর্ণ তারিখ স্থানীয় মন্দিরের সঙ্গে মিলিয়ে নিন।' }
  };

  // Festivals — m: amanta lunar month index (0 = Chaitra), o: tithi ordinal (0..29),
  // w: moment of the day the tithi is checked: sr = sunrise, noon, apar = afternoon, ss = sunset, mid = midnight.
  // follow: observed the day after another festival.
  const FEST = [
    { k: 'bhaktivinoda_app', f: 'noon', m: 5, o: 12, w: 'sr', n: { en: 'Srila Bhaktivinoda Thakura Appearance', hi: 'श्रील भक्तिविनोद ठाकुर आविर्भाव', bn: 'শ্রীল ভক্তিবিনোদ ঠাকুরের আবির্ভাব' } },
    { k: 'bhaktivinoda_dis', f: 'noon', m: 2, o: 29, w: 'sr', n: { en: 'Srila Bhaktivinoda Thakura Disappearance', hi: 'श्रील भक्तिविनोद ठाकुर तिरोभाव', bn: 'শ্রীল ভক্তিবিনোদ ঠাকুরের তিরোভাব' } },
    { k: 'gaurakisora_dis', f: 'noon', m: 7, o: 10, w: 'sr', n: { en: 'Srila Gaura Kishora Dasa Babaji Disappearance', hi: 'श्रील गौर किशोर दास बाबाजी तिरोभाव', bn: 'শ্রীল গৌরকিশোর দাস বাবাজীর তিরোভাব' } },
    { k: 'ramanavami', f: 'sunset', m: 0, o: 8, w: 'noon', n: { en: 'Sri Rama Navami', hi: 'श्री रामनवमी', bn: 'শ্রীরামনবমী' } },
    { k: 'akshaya', m: 1, o: 2, w: 'sr', n: { en: 'Akshaya Tritiya', hi: 'अक्षय तृतीया', bn: 'অক্ষয় তৃতীয়া' } },
    { k: 'nrisimha', f: 'dusk', m: 1, o: 13, w: 'ss', n: { en: 'Sri Nrisimha Chaturdashi', hi: 'श्री नृसिंह चतुर्दशी', bn: 'শ্রীনৃসিংহ চতুর্দশী' } },
    { k: 'panihati', m: 2, o: 12, w: 'sr', n: { en: 'Panihati Cida-Dahi Utsava', hi: 'पानीहाटी चिड़ा-दही महोत्सव', bn: 'পানিহাটি চিড়া-দই মহোৎসব' } },
    { k: 'snana', m: 2, o: 14, w: 'sr', n: { en: 'Snana Yatra', hi: 'स्नान यात्रा', bn: 'স্নানযাত্রা' } },
    { k: 'ratha', m: 3, o: 1, w: 'sr', n: { en: 'Ratha Yatra', hi: 'रथ यात्रा', bn: 'রথযাত্রা' } },
    { k: 'guru', m: 3, o: 14, w: 'sr', n: { en: 'Guru (Vyasa) Purnima', hi: 'गुरु (व्यास) पूर्णिमा', bn: 'গুরু (ব্যাস) পূর্ণিমা' } },
    { k: 'jhulan1', m: 4, o: 10, w: 'sr', n: { en: 'Jhulan Yatra begins', hi: 'झूलन यात्रा आरंभ', bn: 'ঝুলন যাত্রা শুরু' } },
    { k: 'jhulan2', f: 'noon', m: 4, o: 14, w: 'sr', n: { en: 'Jhulan Yatra ends · Balarama Purnima', hi: 'झूलन यात्रा समाप्त · बलराम पूर्णिमा', bn: 'ঝুলন যাত্রা সমাপ্ত · বলরাম পূর্ণিমা' } },
    { k: 'janma', f: 'midnight', m: 4, o: 22, w: 'mid', n: { en: 'Sri Krishna Janmashtami', hi: 'श्री कृष्ण जन्माष्टमी', bn: 'শ্রীকৃষ্ণ জন্মাষ্টমী' } },
    { k: 'nanda', follow: 'janma', n: { en: 'Nandotsava', hi: 'नन्दोत्सव', bn: 'নন্দোৎসব' } },
    { k: 'radha', f: 'noon', m: 5, o: 7, w: 'sr', n: { en: 'Sri Radhashtami', hi: 'श्री राधाष्टमी', bn: 'শ্রীরাধাষ্টমী' } },
    { k: 'vamana', f: 'prev', m: 5, o: 11, w: 'sr', n: { en: 'Vamana Dvadashi', hi: 'वामन द्वादशी', bn: 'বামন দ্বাদশী' } },
    { k: 'vijaya', m: 6, o: 9, w: 'apar', n: { en: 'Vijaya Dashami', hi: 'विजया दशमी', bn: 'বিজয়া দশমী' } },
    { k: 'sharad', m: 6, o: 14, w: 'sr', n: { en: 'Sharad (Rasa) Purnima', hi: 'शरद (रास) पूर्णिमा', bn: 'শারদ (রাস) পূর্ণিমা' } },
    { k: 'dipavali', m: 6, o: 29, w: 'ss', n: { en: 'Dipavali', hi: 'दीपावली', bn: 'দীপাবলী' } },
    { k: 'govardhan', m: 7, o: 0, w: 'sr', n: { en: 'Govardhana Puja', hi: 'गोवर्धन पूजा', bn: 'গোবর্ধন পূজা' } },
    { k: 'gopashtami', m: 7, o: 7, w: 'sr', n: { en: 'Gopashtami', hi: 'गोपाष्टमी', bn: 'গোপাষ্টমী' } },
    { k: 'kurma', m: 9, o: 11, w: 'sr', n: { en: 'Kurma Dvadashi', hi: 'कूर्म द्वादशी', bn: 'কূর্ম দ্বাদশী' } },
    { k: 'pusya', m: 9, o: 14, w: 'sr', n: { en: 'Krishna Pusya Abhisheka', hi: 'कृष्ण पुष्य अभिषेक', bn: 'কৃষ্ণ পুষ্যাভিষেক' } },
    { k: 'vasanta', m: 10, o: 4, w: 'sr', n: { en: 'Vasanta Panchami', hi: 'वसन्त पंचमी', bn: 'বসন্ত পঞ্চমী' } },
    { k: 'advaita', f: 'noon', m: 10, o: 6, w: 'sr', n: { en: 'Sri Advaita Acarya Appearance', hi: 'श्री अद्वैत आचार्य आविर्भाव', bn: 'শ্রীঅদ্বৈত আচার্যের আবির্ভাব' } },
    { k: 'varaha', f: 'prev', m: 10, o: 11, w: 'sr', n: { en: 'Varaha Dvadashi', hi: 'वराह द्वादशी', bn: 'বরাহ দ্বাদশী' } },
    { k: 'nityananda', f: 'noon', m: 10, o: 12, w: 'sr', n: { en: 'Sri Nityananda Trayodashi', hi: 'श्री नित्यानन्द त्रयोदशी', bn: 'শ্রীনিত্যানন্দ ত্রয়োদশী' } },
    { k: 'shivaratri', m: 10, o: 28, w: 'mid', n: { en: 'Maha Shivaratri', hi: 'महाशिवरात्रि', bn: 'মহাশিবরাত্রি' } },
    { k: 'gaura', f: 'moonrise', m: 11, o: 14, w: 'sr', n: { en: 'Sri Gaura Purnima', hi: 'श्री गौर पूर्णिमा', bn: 'শ্রীগৌর পূর্ণিমা' } },
    { k: 'hera', m: 3, o: 4, w: 'sr', n: { en: 'Hera Panchami', hi: 'हेरा पंचमी', bn: 'হেরা পঞ্চমী' } },
    { k: 'returnratha', m: 3, o: 9, w: 'sr', n: { en: 'Return Ratha Yatra', hi: 'उल्टा रथ यात्रा', bn: 'উল্টো রথযাত্রা' } },
    { k: 'madhva', m: 6, o: 9, w: 'apar', n: { en: 'Sri Madhvacarya Appearance', hi: 'श्री मध्वाचार्य आविर्भाव', bn: 'শ্রীমধ্বাচার্যের আবির্ভাব' } },
    { k: 'radhakunda', m: 6, o: 22, w: 'sr', n: { en: 'Radha Kunda Snana (Bahulashtami)', hi: 'राधा कुण्ड स्नान (बहुलाष्टमी)', bn: 'রাধাকুণ্ড স্নান (বহুলাষ্টমী)' } },
    { k: 'prabhupada_dis', f: 'noon', m: 7, o: 3, w: 'sr', n: { en: 'Srila Prabhupada Disappearance', hi: 'श्रील प्रभुपाद तिरोभाव', bn: 'শ্রীল প্রভুপাদের তিরোভাব' } },
    { k: 'kartika_purnima', m: 7, o: 14, w: 'sr', n: { en: 'Kartika Purnima (Damodara masa ends)', hi: 'कार्तिक पूर्णिमा (दामोदर मास समाप्त)', bn: 'কার্তিক পূর্ণিমা (দামোদর মাস সমাপ্ত)' } },
    { k: 'narahari', m: 7, o: 25, w: 'sr', n: { en: 'Sri Narahari Sarakara Thakura Disappearance', hi: 'श्री नरहरि सरकार ठाकुर तिरोभाव', bn: 'শ্রীনরহরি সরকার ঠাকুরের তিরোভাব' } },
    { k: 'bsst_dis', f: 'noon', m: 8, o: 18, w: 'sr', n: { en: 'Srila Bhaktisiddhanta Sarasvati Thakura Disappearance', hi: 'श्रील भक्तिसिद्धान्त सरस्वती ठाकुर तिरोभाव', bn: 'শ্রীল ভক্তিসিদ্ধান্ত সরস্বতী ঠাকুরের তিরোভাব' } },
    { k: 'bsst_app', f: 'noon', m: 10, o: 19, w: 'sr', n: { en: 'Srila Bhaktisiddhanta Sarasvati Thakura Appearance', hi: 'श्रील भक्तिसिद्धान्त सरस्वती ठाकुर आविर्भाव', bn: 'শ্রীল ভক্তিসিদ্ধান্ত সরস্বতী ঠাকুরের আবির্ভাব' } },
    { k: 'gadadhara_app', m: 1, o: 29, w: 'sr', n: { en: 'Sri Gadadhara Pandita Appearance', hi: 'श्री गदाधर पण्डित आविर्भाव', bn: 'শ্রীগদাধর পণ্ডিতের আবির্ভাব' } },
    { k: 'gadadhara_dis', m: 2, o: 29, w: 'sr', n: { en: 'Sri Gadadhara Pandita Disappearance', hi: 'श्री गदाधर पण्डित तिरोभाव', bn: 'শ্রীগদাধর পণ্ডিতের তিরোভাব' } },
    { k: 'prabhupada_app', f: 'noon', follow: 'janma', n: { en: 'Srila Prabhupada Appearance', hi: 'श्रील प्रभुपाद आविर्भाव', bn: 'শ্রীল প্রভুপাদের আবির্ভাব' } }
  ];

  // Gaudiya masas run Purnima→Purnima (purnimanta): after Purnima (Krishna paksha) the next masa has begun.
  const gmIdx = d => (d.m + (d.T >= 15 ? 1 : 0)) % 12;

  // Gaurabda year starts on Gaura Purnima (Phalguna Purnima); Gaura Purnima 1486 CE = year 0.
  function gaurabdaYear(d) {
    const gy = d.date.getFullYear(), gm = d.date.getMonth() + 1;
    const before = gm <= 4 && d.m >= 9 && !(d.m === 11 && d.T >= 14);
    return gy - 1486 - (before ? 1 : 0);
  }

  // ── Language / formatting ──
  let LG = 'bn';
  const LOC = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-BD' };
  const tx = k => (T[LG] || T.en)[k];
  const nf = n => Number(n).toLocaleString(LOC[LG], { useGrouping: false });
  const up = s => s.replace(/\b(am|pm)\b/i, m => m.toUpperCase());
  const fT = d => up(d.toLocaleTimeString(LOC[LG], { hour: 'numeric', minute: '2-digit', hour12: true }));
  const fTjd = jd => fT(new Date(Math.round((jd - 2440587.5) * 86400000 / 60000) * 60000));
  const sd = d => d.toLocaleDateString(LOC[LG], { day: 'numeric', month: 'short' });
  const tn = o => { const p = o % 15, a = TNL[LG] || TNL.en; return p === 14 ? (o < 15 ? a[14] : a[15]) : a[p]; };
  const pk = o => (PAKSHA[LG] || PAKSHA.en)[o < 15 ? 0 : 1];
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const dkey = d => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();

  // ── State / location ──
  const S = { y: new Date().getFullYear(), m: new Date().getMonth(), sel: null, timer: null, lastKey: '' };
  function coords() {
    if (window._appLat && window._appLng) return { lat: +window._appLat, lng: +window._appLng, gps: true };
    try {
      const la = parseFloat(localStorage.getItem('rjap_lastLat')), ln = parseFloat(localStorage.getItem('rjap_lastLng'));
      if (!isNaN(la) && !isNaN(ln)) return { lat: la, lng: ln, gps: true };
    } catch (e) {}
    return { lat: 23.8103, lng: 90.4125, gps: false };
  }
  function lang() { try { return (typeof secLang === 'function') ? secLang('bc') : 'bn'; } catch (e) { return 'bn'; } }

  // ── Festival evaluation over a padded list of days ──
  // tithi at the festival's own observance moment (w) on day i
  function momentHit(days, i, f) {
    const d = days[i], n = days[i + 1];
    if (!d || !n || d.adh) return false;
    let jd = d.sr;
    if (f.w === 'noon') jd = (d.sr + d.ss) / 2;
    else if (f.w === 'ss') jd = d.ss;
    else if (f.w === 'apar') jd = d.sr + (d.ss - d.sr) * 0.7;   // aparahna (afternoon)
    else if (f.w === 'mid') jd = (d.ss + n.sr) / 2;
    return d.m === f.m && tithiOrd(jd) === f.o;
  }
  // tithi at sunrise, including the kshaya case (tithi begins and ends between two sunrises → that day)
  function sunriseHit(days, i, f) {
    const d = days[i], n = days[i + 1];
    if (!d || !n || d.adh) return false;
    if (d.m === f.m && d.T === f.o) return true;
    const ref = f.o === 0 ? n : d;                 // Pratipada after a new moon belongs to the next day's month
    return !ref.adh && ref.m === f.m && d.T === (f.o + 29) % 30 && n.T === (f.o + 1) % 30;
  }
  function festHit(days, i, f) {
    if (f.follow) { const base = FEST.find(x => x.k === f.follow); return i > 0 && festHit(days, i - 1, base); }
    if (f.w === 'sr') return sunriseHit(days, i, f) && !(i > 0 && sunriseHit(days, i - 1, f));   // vriddhi → first day
    const M = j => momentHit(days, j, f);
    if (M(i)) return !(i > 0 && M(i - 1));
    // The tithi is absent at the observance moment on every nearby day → use the sunrise tithi instead
    if ((i > 0 && M(i - 1)) || M(i + 1)) return false;
    return sunriseHit(days, i, f) && !(i > 0 && sunriseHit(days, i - 1, f));
  }

  // ── Month data ──
  let LAST = null;
  const PAD = 2;
  function monthData(lat, lng, y, m) {
    const nDays = new Date(y, m + 1, 0).getDate();
    const days = [];
    for (let k = -PAD; k <= nDays + 1; k++) days.push(dayData(new Date(y, m, 1 + k, 12), lat, lng));
    const out = [];
    for (let day = 1; day <= nDays; day++) {
      const i = day - 1 + PAD, d = days[i];
      const fests = FEST.filter(f => festHit(days, i, f));
      out.push({ day, d, fests, ek: null, par: null, pv: days[i - 1], nx: days[i + 1] });
    }
    // Ekadashi fast / parana from the Ekadashi engine (Vaishnava rules)
    try {
      if (window._ekEngine) {
        const res = window._ekEngine.run(lat, lng, new Date(y, m, -5, 12), new Date(y, m + 1, 7, 12), 'vaishnava', LG);
        res.forEach(r => {
          out.forEach(o => {
            if (sameDay(r.fastDay.date, o.d.date)) o.ek = r;
            if (sameDay(r.paranaDay.date, o.d.date)) o.par = r;
          });
        });
      }
    } catch (e) { console.warn('[vaishnava] ekadashi engine', e); }
    return out;
  }

  // ── CSS ──
  const CSS = `
#vaishnava-view{display:none;padding:0 12px 28px;font-family:'Inter',sans-serif;color:var(--tl,#ECEEFB)}
#vaishnava-view .vc-head{text-align:center;margin:2px 0 10px}
#vaishnava-view .vc-title{font-size:15px;font-weight:700;letter-spacing:.04em;color:#ffa6bf}
#vaishnava-view .vc-sub{font-size:11px;color:var(--td,#8089B8);margin-top:4px;line-height:1.4}
#vaishnava-view .vc-nav{display:flex;align-items:center;gap:6px;margin:8px 0}
#vaishnava-view .vc-nav button{flex:0 0 auto;min-width:38px;padding:8px 6px;border-radius:12px;border:1px solid rgba(184,196,245,.25);background:transparent;color:var(--td,#8089B8);font-size:13px;font-weight:600;cursor:pointer}
#vaishnava-view .vc-nav .vc-mon{flex:1;text-align:center;font-size:14px;font-weight:700;color:var(--tl,#ECEEFB);border:none;pointer-events:none}
#vaishnava-view .vc-nav .vc-today{font-size:11px;padding:8px 10px;border-color:rgba(255,166,191,.5);color:#ffa6bf}
#vaishnava-view .vc-dow,#vaishnava-view .vc-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
#vaishnava-view .vc-dow div{text-align:center;font-size:10px;font-weight:600;color:var(--td,#8089B8);padding:2px 0}
#vaishnava-view .vc-cell{position:relative;min-height:54px;border-radius:10px;border:1px solid rgba(184,196,245,.14);background:rgba(255,255,255,.03);padding:3px 2px 2px;text-align:center;cursor:pointer;overflow:hidden}
#vaishnava-view .vc-cell.blank{border:none;background:transparent;cursor:default}
#vaishnava-view .vc-cell.today{border-color:rgba(255,166,191,.7)}
#vaishnava-view .vc-cell.sel{background:rgba(255,166,191,.16);border-color:rgba(255,166,191,.8)}
#vaishnava-view .vc-cell.ek{background:rgba(255,170,110,.10)}
#vaishnava-view .vc-dn{font-size:14px;font-weight:700;line-height:1.15}
#vaishnava-view .vc-tt{font-size:8.5px;line-height:1.15;color:var(--td,#8089B8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 1px}
#vaishnava-view .vc-moon{position:absolute;top:1px;right:2px;font-size:9px;line-height:1}
#vaishnava-view .vc-img{display:block;width:26px;height:26px;margin:1px auto 0;border-radius:50%;object-fit:cover;border:1.5px solid rgba(255,166,191,.7)}
#vaishnava-view .vc-limg{flex:0 0 38px;width:38px;height:38px;border-radius:50%;object-fit:cover;border:1.5px solid rgba(255,166,191,.6)}
#vaishnava-view .vc-dots{display:flex;justify-content:center;gap:3px;margin-top:3px}
#vaishnava-view .vc-dot{width:6px;height:6px;border-radius:50%}
#vaishnava-view .dot-f{background:#f5d17a}
#vaishnava-view .dot-e{background:#ff9d5c}
#vaishnava-view .dot-p{background:#5ed0c2}
#vaishnava-view .vc-legend{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;font-size:10px;color:var(--td,#8089B8);margin:8px 0 10px}
#vaishnava-view .vc-legend i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:4px;vertical-align:middle}
#vaishnava-view .vc-card{background:rgba(255,255,255,.04);border:1px solid rgba(184,196,245,.18);border-radius:16px;padding:12px 13px;margin-bottom:10px}
#vaishnava-view .vc-card h4{margin:0 0 6px;font-size:14px;font-weight:700;color:var(--tl,#ECEEFB)}
#vaishnava-view .vc-row{display:flex;justify-content:space-between;gap:10px;font-size:12px;line-height:1.5;padding:2px 0;color:var(--tl,#ECEEFB)}
#vaishnava-view .vc-row span:first-child{color:var(--td,#8089B8)}
#vaishnava-view .vc-row span:last-child{text-align:right}
#vaishnava-view .vc-ev{margin-top:8px;padding-top:8px;border-top:1px solid rgba(184,196,245,.14)}
#vaishnava-view .vc-ev div{font-size:12.5px;line-height:1.5;padding:2px 0}
#vaishnava-view .vc-ev small{display:block;color:var(--td,#8089B8);font-size:11px}
#vaishnava-view .vc-ev .f{color:#f5d17a}
#vaishnava-view .vc-ev .e{color:#ffbe8a}
#vaishnava-view .vc-ev .p{color:#7fe0d3}
#vaishnava-view .vc-list{margin-top:4px}
#vaishnava-view .vc-li{display:flex;gap:10px;align-items:flex-start;padding:7px 2px;border-bottom:1px solid rgba(184,196,245,.1);cursor:pointer;font-size:12.5px;line-height:1.4}
#vaishnava-view .vc-li:last-child{border-bottom:none}
#vaishnava-view .vc-ld{flex:0 0 46px;text-align:center;font-weight:700;color:var(--tl,#ECEEFB);line-height:1.2}
#vaishnava-view .vc-ld small{display:block;font-weight:500;font-size:10px;color:var(--td,#8089B8)}
#vaishnava-view .vc-foot{font-size:10.5px;line-height:1.5;color:var(--td,#8089B8);text-align:center;margin:6px 4px 0}
/* vc-big: larger photos */
#vaishnava-view .vc-cell{min-height:84px;padding:0}
#vaishnava-view .vc-dn{position:absolute;top:2px;left:5px;z-index:2;font-size:13px;text-align:left;text-shadow:0 0 4px #000,0 0 3px #000}
#vaishnava-view .vc-cell .vc-tt{margin-top:18px}
#vaishnava-view .vc-img{width:calc(100% - 6px);height:auto;aspect-ratio:1/1;margin:14px 3px 0;border-width:2px}
#vaishnava-view .vc-dots{position:absolute;left:0;right:0;bottom:2px;margin:0;z-index:2}
#vaishnava-view .vc-cap{position:absolute;left:0;right:0;bottom:0;z-index:3;background:rgba(8,10,28,.82);color:#fff;font-size:9px;line-height:1.2;font-weight:600;padding:2px 1px;overflow-wrap:anywhere;max-height:62%;overflow:hidden}
#vaishnava-view .vc-cap ~ .vc-dots{display:none}
@media (min-width:600px){#vaishnava-view .vc-cap{font-size:12px}}
/* day colours: premium blue for ordinary days, glowing golden yellow for event days */
#vaishnava-view .vc-cell:not(.blank){background:linear-gradient(160deg,#1d3f8f 0%,#12296a 50%,#0a1744 100%);border-color:rgba(120,170,255,.45);box-shadow:inset 0 1px 0 rgba(190,215,255,.22)}
#vaishnava-view .vc-cell:not(.blank) .vc-tt{color:#b9ceff}
#vaishnava-view .vc-cell.ev:not(.blank){background:linear-gradient(160deg,#fff3a8 0%,#ffd23f 45%,#e3a008 100%);border-color:#ffe98a;box-shadow:0 0 9px 2px rgba(255,205,50,.65),inset 0 1px 0 rgba(255,255,255,.7)}
#vaishnava-view .vc-cell.ev .vc-dn{color:#3a2500;text-shadow:none}
#vaishnava-view .vc-cell.ev .vc-tt{color:#4a3000}
#vaishnava-view .vc-cell.today:not(.blank){border:2px solid #ff7fa8}
#vaishnava-view .vc-cell.sel:not(.blank){outline:2px solid #fff;outline-offset:-3px}
/* tithi name in boxes without a picture: large, in the middle */
#vaishnava-view .vc-cell:not(.blank) .vc-tt{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);margin:0;padding:0 1px;font-size:clamp(10px,2.6vw,19px);font-weight:700;line-height:1.7;overflow:visible;color:#e8efff}
#vaishnava-view .vc-cell.ev:not(.blank) .vc-tt{color:#3a2500}
#vaishnava-view .vc-limg{flex:0 0 60px;width:60px;height:60px}
`;

  // ── Optional pictures: window.VC_IMAGES = { eventKey: 'path/to/image.jpg' } (vaishnava-images.js) ──
  const imgOf = o => { const M = window.VC_IMAGES || {}; for (const f of o.fests) if (M[f.k]) return M[f.k]; return o.ek ? (window.VC_EK_ICON || '') : ''; };
  const IMG_ERR = 'onerror="this.style.display=\'none\'"';

  // ── Render ──
  // Fasting rule shown with a festival (f: noon | dusk | sunset | midnight | moonrise | prev = previous day till noon)
  const FASTT = {
    en: { noon: 'Fasting till noon', dusk: 'Fasting till dusk', sunset: 'Fasting till sunset', midnight: 'Fasting till midnight', moonrise: 'Fasting till moonrise', prev: 'Fasting observed the previous day till noon', ek: ', in addition to regular Ekadashi fasting' },
    hi: { noon: 'दोपहर तक उपवास', dusk: 'सायंकाल (सूर्यास्त) तक उपवास', sunset: 'सूर्यास्त तक उपवास', midnight: 'मध्यरात्रि तक उपवास', moonrise: 'चन्द्रोदय तक उपवास', prev: 'व्रत पिछले दिन दोपहर तक रखा जाता है', ek: ', नियमित एकादशी व्रत के अतिरिक्त' },
    bn: { noon: 'মধ্যাহ্ন পর্যন্ত উপবাস', dusk: 'সন্ধ্যা (সূর্যাস্ত) পর্যন্ত উপবাস', sunset: 'সূর্যাস্ত পর্যন্ত উপবাস', midnight: 'মধ্যরাত্রি পর্যন্ত উপবাস', moonrise: 'চন্দ্রোদয় পর্যন্ত উপবাস', prev: 'আগের দিন মধ্যাহ্ন পর্যন্ত উপবাস পালন', ek: ', নিয়মিত একাদশী ব্রতের অতিরিক্ত' }
  };
  function fastSub(f, o, c) {
    if (!f.f) return '';
    const T = FASTT[LG] || FASTT.en;
    let t = T[f.f] || FASTT.en[f.f], tm = '';
    try {
      if (f.f === 'noon') tm = fT(new Date((+o.d.srD + +o.d.ssD) / 2));
      else if (f.f === 'dusk' || f.f === 'sunset') tm = fT(o.d.ssD);
      else if (f.f === 'midnight' && o.nx) tm = fTjd((o.d.ss + o.nx.sr) / 2);
      else if (f.f === 'prev' && o.pv) tm = fT(new Date((+o.pv.srD + +o.pv.ssD) / 2));
      else if (f.f === 'moonrise' && c) {
        const dt = o.d.date, m = SunCalc.getMoonTimes(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 12), c.lat, c.lng);
        if (m && m.rise) tm = fT(m.rise);
      }
    } catch (e) {}
    if (tm) t += ' (' + tm + ')';
    if (o.ek && f.f === 'noon') t += T.ek;
    return '<small>' + t + '</small>';
  }

  function evLines(o, c) {
    const lines = [];
    o.fests.forEach(f => lines.push({ c: 'f', t: (f.n[LG] || f.n.en) + fastSub(f, o, c) }));
    if (o.ek) {
      const nm = o.ek.names[LG] || o.ek.names.en;
      lines.push({ c: 'e', t: nm + ' — ' + tx('ekFast') });
    }
    if (o.par) {
      const w = o.par.win;
      let when = tx('pAfter');
      if (w && w.start) when = w.end ? tx('pFrom') + ' ' + fTjd(w.start) + ' ' + tx('pTo') + ' ' + fTjd(w.end) : tx('pFrom') + ' ' + fTjd(w.start);
      lines.push({ c: 'p', t: tx('parana') + ': ' + when });
    }
    return lines;
  }

  function moonTxt(date, c) {
    try {
      const m = SunCalc.getMoonTimes(new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12), c.lat, c.lng);
      return (m.rise ? fT(m.rise) : '—') + ' / ' + (m.set ? fT(m.set) : '—');
    } catch (e) { return '—'; }
  }
  function detailHTML(o, c) {
    const d = o.d, date = d.date;
    const ty = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
    let endTxt = '';
    try {
      const end = jdToDate(crossing(d.sr, ((d.T + 1) * 12) % 360));
      endTxt = ' · ' + tx('till') + ' ' + (sameDay(end, date) ? '' : sd(end) + ', ') + fT(end);
    } catch (e) {}
    const lines = evLines(o, c);
    const head = date.toLocaleDateString(LOC[LG], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return '<div class="vc-card"><h4>' + head + '</h4>' +
      '<div class="vc-row"><span>' + tx('tithi') + '</span><span>' + pk(d.T) + ' ' + tn(d.T) + endTxt + '</span></div>' +
      '<div class="vc-row"><span>' + tx('masa') + '</span><span>' + (d.adh ? tx('adhika') + ' ' : '') + GMASA[LG][gmIdx(d)] + ' (' + LMASA[LG][gmIdx(d)] + ') · ' + tx('gaurabda') + ' ' + nf(gaurabdaYear(d)) + '</span></div>' +
      '<div class="vc-row"><span>' + tx('nak') + '</span><span>' + NAKL[LG][d.nk] + '</span></div>' +
      '<div class="vc-row"><span>' + tx('yoga') + '</span><span>' + YOGAL[LG][d.yg] + '</span></div>' +
      '<div class="vc-row"><span>' + tx('karana') + '</span><span>' + KARL[LG][d.kr] + '</span></div>' +
      '<div class="vc-row"><span>' + tx('brahma') + '</span><span>' + fT(new Date(+d.srD - 96 * 60000)) + '</span></div>' +
      '<div class="vc-row"><span>' + tx('sunrise') + ' / ' + tx('sunset') + '</span><span>' + fT(d.srD) + ' / ' + fT(d.ssD) + '</span></div>' +
      '<div class="vc-row"><span>' + tx('noon') + '</span><span>' + fT(new Date((+d.srD + +d.ssD) / 2)) + '</span></div>' +
      '<div class="vc-row"><span>' + tx('moon') + '</span><span>' + moonTxt(date, c) + '</span></div>' +
      (lines.length ? '<div class="vc-ev">' + lines.map(l => '<div class="' + l.c + '">' + l.t + '</div>').join('') + '</div>' : '') +
      '</div>';
  }

  function build() {
    const c = coords(); LG = lang(); if (LG !== 'hi' && LG !== 'bn') LG = 'bn';
    const el = document.getElementById('vaishnava-view'); if (!el) return;
    const now = new Date();
    const data = monthData(c.lat, c.lng, S.y, S.m);
    LAST = { data, c };
    if (!S.sel || S.sel.y !== S.y || S.sel.m !== S.m) {
      S.sel = { y: S.y, m: S.m, day: (now.getFullYear() === S.y && now.getMonth() === S.m) ? now.getDate() : 1 };
    }
    const first = new Date(S.y, S.m, 1, 12), lead = first.getDay();
    const monTitle = first.toLocaleDateString(LOC[LG], { month: 'long', year: 'numeric' });
    // masa label(s) of this month
    const seen = [];
    data.forEach(o => { const k = (o.d.adh ? '+' : '') + gmIdx(o.d) + '|' + gaurabdaYear(o.d); if (!seen.some(s => s.k === k)) seen.push({ k, o }); });
    const masaTxt = seen.map(s => (s.o.d.adh ? tx('adhika') + ' ' : '') + GMASA[LG][gmIdx(s.o.d)]).join(' → ') + ' · ' + tx('gaurabda') + ' ' + [...new Set(seen.map(s => nf(gaurabdaYear(s.o.d))))].join('–');
    const locTxt = c.lat.toFixed(3) + '°N ' + c.lng.toFixed(3) + '°E' + (c.gps ? '' : tx('gpsOff'));

    let dow = '';
    for (let i = 0; i < 7; i++) dow += '<div>' + new Date(2023, 0, 1 + i, 12).toLocaleDateString(LOC[LG], { weekday: 'short' }) + '</div>';
    // event names written inside the date box (shortened by vc-short-names.js)
    const capOf = o => {
      const t = o.fests.map(f => f.n[LG] || f.n.en);
      if (o.ek) t.push((o.ek.names[LG] || o.ek.names.en) + ' — ' + tx('ekFast'));
      if (o.par) t.push(tx('parana'));
      return t.length ? '<div class="vc-cap">' + t.map(x => '<div>' + x + '</div>').join('') + '</div>' : '';
    };
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<div class="vc-cell blank"></div>';
    data.forEach(o => {
      const isToday = sameDay(o.d.date, now), isSel = o.day === S.sel.day;
      const moon = o.d.T === 14 ? '🌕' : o.d.T === 29 ? '🌑' : '';
      let dots = '';
      if (o.fests.length) dots += '<span class="vc-dot dot-f"></span>';
      if (o.ek) dots += '<span class="vc-dot dot-e"></span>';
      if (o.par) dots += '<span class="vc-dot dot-p"></span>';
      const im = imgOf(o);
      cells += '<div class="vc-cell' + (isToday ? ' today' : '') + (isSel ? ' sel' : '') + (o.ek ? ' ek' : '') + (o.fests.length || o.ek || o.par ? ' ev' : '') + '" data-d="' + o.day + '">' +
        (moon ? '<span class="vc-moon">' + moon + '</span>' : '') +
        '<div class="vc-dn">' + nf(o.day) + '</div>' +
        (im ? '<img class="vc-img" src="' + im + '" loading="lazy" alt="" ' + IMG_ERR + '>' : '<div class="vc-tt">' + tn(o.d.T) + '</div>') +
        capOf(o) + '<div class="vc-dots">' + dots + '</div></div>';
    });

    const selObj = data[S.sel.day - 1];
    const listItems = data.filter(o => o.fests.length || o.ek || o.par);
    const list = listItems.length ? listItems.map(o => {
      const lines = evLines(o, c);
      const im = imgOf(o);
      return '<div class="vc-li" data-d="' + o.day + '">' + (im ? '<img class="vc-limg" src="' + im + '" loading="lazy" alt="" ' + IMG_ERR + '>' : '') + '<div class="vc-ld">' + nf(o.day) + '<small>' + o.d.date.toLocaleDateString(LOC[LG], { weekday: 'short' }) + '</small></div><div class="vc-ev" style="margin:0;padding:0;border:none">' +
        lines.map(l => '<div class="' + l.c + '">' + l.t + '</div>').join('') + '</div></div>';
    }).join('') : '<div class="vc-foot">' + tx('none') + '</div>';

    el.innerHTML =
      '<div class="vc-head"><div class="vc-title">🪔 ' + tx('title') + '</div><div class="vc-sub">' + masaTxt + '<br>📍 ' + locTxt + '</div></div>' +
      '<div class="vc-nav"><button id="vc-prev">‹</button><button class="vc-mon">' + monTitle + '</button><button class="vc-today" id="vc-today">' + tx('today') + '</button><button id="vc-next">›</button></div>' +
      '<div class="vc-dow">' + dow + '</div><div class="vc-grid">' + cells + '</div>' +
      '<div class="vc-legend"><span><i class="dot-f"></i>' + tx('lgFest') + '</span><span><i class="dot-e"></i>' + tx('lgEk') + '</span><span><i class="dot-p"></i>' + tx('lgPar') + '</span><span>🌕 🌑</span></div>' +
      detailHTML(selObj, c) +
      '<div class="vc-card"><h4>' + tx('events') + '</h4><div class="vc-list">' + list + '</div></div>' +
      '<div class="vc-foot">' + tx('foot') + '</div>';

    S.lastKey = key();
    const pick = day => { S.sel.day = day; build(); };
    el.querySelectorAll('.vc-cell[data-d],.vc-li[data-d]').forEach(n => n.addEventListener('click', () => {
      const dd = +n.dataset.d; pick(dd); vcOpenDay(dd - 1);
    }));
    el.querySelector('#vc-prev').addEventListener('click', () => { S.m--; if (S.m < 0) { S.m = 11; S.y--; } build(); });
    el.querySelector('#vc-next').addEventListener('click', () => { S.m++; if (S.m > 11) { S.m = 0; S.y++; } build(); });
    el.querySelector('#vc-today').addEventListener('click', () => { const n = new Date(); S.y = n.getFullYear(); S.m = n.getMonth(); S.sel = null; build(); });
  }
  // ---- Day details: opens when a date is tapped (festival photo + fasting + Ekadashi fasting duration) ----
  const DV = {
    hi: { close: 'बंद करें', ek: 'एकादशी व्रत', fastBegins: 'उपवास आरंभ (सूर्योदय)', parana: 'पारण का समय', dur: 'उपवास की अवधि', durNote: 'सूर्योदय से पारण आरंभ तक', h: 'घंटे', m: 'मिनट', parDay: 'पारण का दिन', none: 'आज कोई विशेष उत्सव नहीं', prev: 'पिछला दिन', next: 'अगला दिन' },
    bn: { close: 'বন্ধ করুন', ek: 'একাদশী ব্রত', fastBegins: 'উপবাস শুরু (সূর্যোদয়)', parana: 'পারণের সময়', dur: 'উপবাসের সময়কাল', durNote: 'সূর্যোদয় থেকে পারণ শুরু পর্যন্ত', h: 'ঘণ্টা', m: 'মিনিট', parDay: 'পারণের দিন', none: 'আজ কোনো বিশেষ উৎসব নেই', prev: 'আগের দিন', next: 'পরের দিন' }
  };
  const DV_CSS = `
#vc-dv{display:block!important;position:fixed;inset:0;z-index:99999;background:#0a0f24;overflow-y:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px calc(env(safe-area-inset-bottom,0px) + 28px)}
#vc-dv .dv-top{display:flex;align-items:center;gap:8px;margin-bottom:12px}
#vc-dv .dv-top button{flex:0 0 auto;min-width:40px;padding:9px 10px;border-radius:12px;border:1px solid rgba(184,196,245,.3);background:transparent;color:var(--tl,#ECEEFB);font-size:14px;font-weight:600;cursor:pointer}
#vc-dv .dv-top .dv-x{border-color:rgba(255,166,191,.6);color:#ffa6bf;font-size:12px}
#vc-dv .dv-date{flex:1;text-align:center;font-size:14px;font-weight:700;line-height:1.3}
#vc-dv .dv-hero{text-align:center;padding:14px 8px 16px;margin-bottom:12px;border-radius:18px;border:1px solid rgba(245,209,122,.35);background:rgba(245,209,122,.06)}
#vc-dv .dv-ekc{border-color:rgba(255,157,92,.5);background:rgba(255,157,92,.08)}
#vc-dv .dv-parc{border-color:rgba(94,208,194,.45);background:rgba(94,208,194,.07)}
#vc-dv .dv-img{display:block;width:min(62vw,240px);height:min(62vw,240px);margin:0 auto 10px;border-radius:50%;object-fit:cover;border:3px solid rgba(255,166,191,.75);box-shadow:0 0 28px rgba(255,166,191,.25)}
#vc-dv .dv-name{font-size:17px;font-weight:700;line-height:1.35;color:#f5d17a}
#vc-dv .dv-ekc .dv-name{color:#ffbe8a}
#vc-dv .dv-parc .dv-name{color:#7fe0d3}
#vc-dv .dv-fast small{display:block;margin-top:6px;font-size:13px;color:#ffbe8a;line-height:1.4}
#vc-dv .dv-rows{margin-top:10px;text-align:left}
#vc-dv .dv-big{font-size:20px;font-weight:700;color:#ffd7ad;margin:2px 0}
#vc-dv .dv-note{font-size:11px;color:var(--td,#8089B8);margin-top:2px}
#vc-dv .dv-none{text-align:center;color:var(--td,#8089B8);font-size:12.5px;padding:8px 0 14px}
#vc-dv .vc-card>h4,#vc-dv .vc-ev{display:none}
`;
  function vcCloseDay() {
    const el = document.getElementById('vc-dv'); if (el) el.remove();
    try { document.body.style.overflow = ''; } catch (e) {}
    document.removeEventListener('keydown', vcDvKey);
  }
  function vcDvKey(e) { if (e.key === 'Escape') vcCloseDay(); }
  function vcOpenDay(idx) {
    if (!LAST) return;
    idx = Math.max(0, Math.min(LAST.data.length - 1, idx));
    const o = LAST.data[idx], c = LAST.c, D = DV[LG] || DV.bn, M = window.VC_IMAGES || {};
    if (!document.getElementById('vc-dv-style')) {
      const st = document.createElement('style'); st.id = 'vc-dv-style';
      st.textContent = CSS.split('#vaishnava-view').join('#vc-dv') + DV_CSS;
      document.head.appendChild(st);
    }
    let el = document.getElementById('vc-dv');
    if (!el) { el = document.createElement('div'); el.id = 'vc-dv'; document.body.appendChild(el); document.addEventListener('keydown', vcDvKey); }
    try { document.body.style.overflow = 'hidden'; } catch (e) {}
    const date = o.d.date;
    const head = date.toLocaleDateString(LOC[LG], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    let body = '';
    o.fests.forEach(f => {
      const im = M[f.k];
      const fs = (typeof fastSub === 'function') ? fastSub(f, o, c) : '';
      body += '<div class="dv-hero">' + (im ? '<img class="dv-img" src="' + im + '" alt="" ' + IMG_ERR + '>' : '') +
        '<div class="dv-name">' + (f.n[LG] || f.n.en) + '</div>' + (fs ? '<div class="dv-fast">' + fs + '</div>' : '') + '</div>';
    });
    if (o.ek) {
      const r = o.ek, start = r.fastDay.srD, w = r.win;
      const pS = (w && w.start) ? jdToDate(w.start) : r.paranaDay.srD;
      const pE = (w && w.end) ? jdToDate(w.end) : null;
      const mins = Math.max(0, Math.round((pS - start) / 60000));
      const durTxt = nf(Math.floor(mins / 60)) + ' ' + D.h + ' ' + nf(mins % 60) + ' ' + D.m;
      const eim = window.VC_EK_ICON || '';
      body += '<div class="dv-hero dv-ekc">' + (eim ? '<img class="dv-img" src="' + eim + '" alt="" ' + IMG_ERR + '>' : '') +
        '<div class="dv-name">' + (r.names[LG] || r.names.en) + '</div>' +
        '<div class="dv-rows">' +
        '<div class="vc-row"><span>' + D.fastBegins + '</span><span>' + sd(start) + ', ' + fT(start) + '</span></div>' +
        '<div class="vc-row"><span>' + D.parana + '</span><span>' + sd(pS) + ', ' + fT(pS) + (pE ? ' – ' + fT(pE) : '') + '</span></div>' +
        '<div class="vc-row"><span>' + D.dur + '</span><span class="dv-big">' + durTxt + '</span></div>' +
        '<div class="dv-note">' + D.durNote + '</div></div></div>';
    }
    if (o.par) {
      const w = o.par.win;
      let when = tx('pAfter');
      if (w && w.start) when = w.end ? fTjd(w.start) + ' – ' + fTjd(w.end) : tx('pFrom') + ' ' + fTjd(w.start);
      body += '<div class="dv-hero dv-parc"><div class="dv-name">' + D.parDay + '</div><div class="dv-rows"><div class="vc-row"><span>' + D.parana + '</span><span>' + when + '</span></div></div></div>';
    }
    if (!o.fests.length && !o.ek && !o.par) body += '<div class="dv-none">' + D.none + '</div>';
    el.innerHTML =
      '<div class="dv-top"><button class="dv-x" id="dv-x">✕ ' + D.close + '</button>' +
      '<div class="dv-date">' + head + '</div>' +
      '<button id="dv-p" aria-label="' + D.prev + '">‹</button><button id="dv-n" aria-label="' + D.next + '">›</button></div>' +
      body + detailHTML(o, c);
    el.scrollTop = 0;
    el.querySelector('#dv-x').addEventListener('click', vcCloseDay);
    el.querySelector('#dv-p').addEventListener('click', () => vcOpenDay(idx - 1));
    el.querySelector('#dv-n').addEventListener('click', () => vcOpenDay(idx + 1));
  }

  function key() { const c = coords(), n = new Date(); return [n.getFullYear(), n.getMonth(), n.getDate(), c.lat.toFixed(3), c.lng.toFixed(3), S.y, S.m, lang()].join('|'); }

  // ── Mount / lifecycle ──
  function ensureView() {
    let el = document.getElementById('vaishnava-view');
    if (el) return el;
    const mount = document.getElementById('vaishnava-mount');
    if (!mount) return null;
    if (!document.getElementById('vc-style')) { const st = document.createElement('style'); st.id = 'vc-style'; st.textContent = CSS; document.head.appendChild(st); }
    el = document.createElement('div'); el.id = 'vaishnava-view'; mount.appendChild(el);
    return el;
  }
  window.vcActivate = function () {
    const el = ensureView(); if (!el) return;
    el.style.display = 'block';
    try { window.vpEnsureGps && window.vpEnsureGps(); } catch (e) {}
    try { build(); } catch (e) { console.error('[vaishnava]', e); el.innerHTML = '<div style="padding:24px;text-align:center;color:#f87171">Vaishnava calendar error. Please pull down to refresh.</div>'; }
    if (!S.timer) S.timer = setInterval(function () { try { if (key() !== S.lastKey) build(); } catch (e) {} }, 30000);
  };
  window.vcDeactivate = function () {
    const el = document.getElementById('vaishnava-view'); if (el) el.style.display = 'none';
    if (S.timer) { clearInterval(S.timer); S.timer = null; }
  };
  window.vcRefresh = function () { try { build(); } catch (e) {} };

  // test hook (Node / console): window._vcEngine.month(lat, lng, year, monthIndex0, 'en')
  window._vcEngine = {
    month: function (lat, lng, y, m, lang) {
      LG = lang || 'en';
      return monthData(lat, lng, y, m).map(o => ({
        day: o.day, tithi: o.d.T, nak: NAKL.en[o.d.nk], yoga: YOGAL.en[o.d.yg], karana: KARL.en[o.d.kr], masa: o.d.m, adhika: o.d.adh, gaurabda: gaurabdaYear(o.d),
        fests: o.fests.map(f => f.n[LG] || f.n.en),
        ekFast: o.ek ? (o.ek.names[LG] || o.ek.names.en) : null,
        parana: !!o.par
      }));
    }
  };
})();
