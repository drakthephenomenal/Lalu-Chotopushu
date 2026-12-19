/* ══════════════════════════════════════════════════════════════
   Ekadashi Engine — B&C › Ekadashi tab
   Self-contained: injects its own markup + CSS into #ekadashi-mount.
   • Sun/Moon theory is the SAME code as vedic-panchanga/panchanga.js,
     so tithi start/end times match the Vedic Panchanga tab exactly.
   • Sunrise/sunset: SunCalc (vendor/suncalc.js).
   • Location: the app's GPS cache (window._appLat/_appLng or
     localStorage rjap_lastLat/rjap_lastLng); default Dhaka.
   • Fast day: Vaishnava (Hari Bhakti Vilasa — Arunodaya / Dashami-viddha)
     or Smarta (Ekadashi at sunrise).  Parana: after sunrise, outside
     Hari Vasara, before Dvadashi ends, Pratahkal preferred.
   Public hooks: window.ekActivate(), window.ekDeactivate(), window.ekRefresh()
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // ── Astronomy: copied verbatim from panchanga.js (lines 55-119) ──
function toRad(d){return d*Math.PI/180}
function norm(d){let x=d%360;return x<0?x+360:x}
function dateToJD(date){
  const Y=date.getUTCFullYear(),M=date.getUTCMonth()+1;
  const day=date.getUTCDate()+date.getUTCHours()/24+date.getUTCMinutes()/1440+date.getUTCSeconds()/86400;
  let y=Y,m=M;if(m<=2){y--;m+=12}
  const A=Math.floor(y/100),B=2-A+Math.floor(A/4);
  return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+day+B-1524.5;
}
function jdToDate(jd){return new Date((jd-2440587.5)*86400000)}

// ── Lahiri Ayanamsa (IAU standard for Vedic calculations) ────────────────
// Subtracts from tropical to get sidereal longitude
function lahiriAyanamsa(jd){
  // Chitrapaksha/Lahiri — J2000.0 epoch 23.85358°, rate 50.2564"/yr (0.013597°/yr)
  return 23.85358+0.013597*(jd-2451545.0)/365.25;
}





// Sidereal versions used for Nakshatra/Yoga/Karana (Vedic)
function moonLongSid(jd){return norm(moonLong(jd)-lahiriAyanamsa(jd));}
function sunLongSid(jd){return norm(sunLong(jd)-lahiriAyanamsa(jd));}
function sunLong(jd){
  const T=(jd-2451545)/36525;
  let L=280.46646+36000.76983*T+.0003032*T*T;
  let M=norm(357.52911+35999.05029*T-.0001537*T*T);
  const Mr=toRad(M);
  const C=(1.914602-.004817*T-.000014*T*T)*Math.sin(Mr)+(0.019993-.000101*T)*Math.sin(2*Mr)+.000289*Math.sin(3*Mr);
  return norm(L+C);
}
function moonLong(jd){
  const T=(jd-2451545)/36525;
  let L=norm(218.3164477+481267.88123421*T-.0015786*T*T+T*T*T/538841-T*T*T*T/65194000);
  let M=norm(357.5291092+35999.0502909*T-.0001536*T*T+T*T*T/24490000);
  let Mp=norm(134.9633964+477198.8675055*T+.0087414*T*T+T*T*T/69699-T*T*T*T/14712000);
  let F=norm(93.292095+483202.0175233*T-.0036539*T*T-T*T*T/3526000+T*T*T*T/863310000);
  let D=norm(297.8501921+445267.1114034*T-.0018819*T*T+T*T*T/545868-T*T*T*T/113065000);
  const A1=toRad(norm(119.75+131.849*T)),A2=toRad(norm(53.09+479264.29*T));
  const Mr2=toRad(M),Mpr=toRad(Mp),Fr=toRad(F),Dr=toRad(D),L0r=toRad(L);
  let s=0;
  s+=6288774*Math.sin(Mpr);s+=1274027*Math.sin(2*Dr-Mpr);s+=658314*Math.sin(2*Dr);
  s+=213618*Math.sin(2*Mpr);s-=185116*Math.sin(Mr2);s-=114332*Math.sin(2*Fr);
  s+=58793*Math.sin(2*Dr-2*Mpr);s+=57066*Math.sin(2*Dr-Mr2-Mpr);s+=53322*Math.sin(2*Dr+Mpr);
  s+=45758*Math.sin(2*Dr-Mr2);s-=40923*Math.sin(Mr2-Mpr);s-=34720*Math.sin(Dr);
  s-=30383*Math.sin(Mr2+Mpr);s+=15327*Math.sin(2*Dr-2*Fr);s-=12528*Math.sin(Mpr+2*Fr);
  s+=10980*Math.sin(Mpr-2*Fr);s+=10675*Math.sin(4*Dr-Mpr);s+=10034*Math.sin(3*Mpr);
  s+=8548*Math.sin(4*Dr-2*Mpr);s-=7888*Math.sin(2*Dr+Mr2-Mpr);s-=6766*Math.sin(2*Dr+Mr2);
  s-=5163*Math.sin(Dr-Mpr);s+=4987*Math.sin(Dr+Mr2);s+=4036*Math.sin(2*Dr-Mr2+Mpr);
  s+=3994*Math.sin(2*Dr+2*Mpr);s+=3861*Math.sin(4*Dr);s+=3665*Math.sin(2*Dr-3*Mpr);
  s-=2689*Math.sin(Mr2-2*Mpr);s-=2602*Math.sin(2*Dr-Mpr+2*Fr);
  s+=2390*Math.sin(2*Dr-Mr2-2*Mpr);s-=2348*Math.sin(Dr+Mpr);s+=2236*Math.sin(2*Dr-2*Mr2);
  s-=2120*Math.sin(Mr2+2*Mpr);s-=2069*Math.sin(2*Mr2);s+=2048*Math.sin(2*Dr-2*Mr2-Mpr);
  s-=1773*Math.sin(2*Dr+Mpr-2*Fr);s-=1595*Math.sin(2*Dr+2*Fr);s+=1215*Math.sin(4*Dr-Mr2-Mpr);
  s-=1110*Math.sin(2*Mpr+2*Fr);
  s+=3958*Math.sin(A1);s+=1962*Math.sin(L0r-Fr);s+=318*Math.sin(A2);
  return norm(L+s/1000000);
}
function findElong(jdS,jdE,target){
  let lo=jdS,hi=jdE;
  for(let i=0;i<52;i++){const m=(lo+hi)/2;const d=norm(norm(moonLong(m)-sunLong(m))-target);d<180?hi=m:lo=m}
  return(lo+hi)/2;
}

  // ── Engine helpers ──────────────────────────────────────────
  const SYN = 12.1907;                       // mean elongation rate °/day (bisection seed only)
  function elong(jd) { return norm(moonLong(jd) - sunLong(jd)); }
  // next time (about) after fromJD at which Moon–Sun elongation reaches `target`
  function crossing(fromJD, target) {
    const delta = norm(target - elong(fromJD));
    const g = fromJD + delta / SYN;
    return findElong(g - 2.5, g + 2.5, target);
  }
  // Amanta lunar month (0=Chaitra … 11=Phalguna) + adhika flag, from the Sun's rashi at the two new moons
  function lunarMonth(jd) {
    const e = elong(jd);
    const g0 = jd - e / SYN, g1 = jd + (360 - e) / SYN;
    const nm0 = findElong(g0 - 2.5, g0 + 2.5, 0);
    const nm1 = findElong(g1 - 2.5, g1 + 2.5, 0);
    const r0 = Math.floor(sunLongSid(nm0) / 30) % 12;
    const r1 = Math.floor(sunLongSid(nm1) / 30) % 12;
    return { month: (r0 + 1) % 12, adhika: r0 === r1 };
  }
  // All Ekadashi tithis (Shukla = elongation 120–132°, Krishna = 300–312°) starting after fromJD up to toJD
  function genEvents(fromJD, toJD) {
    const out = [];
    let cur = fromJD;
    while (cur < toJD) {
      const a = crossing(cur, 120), b = crossing(cur, 300);
      const Es = Math.min(a, b), target = (Es === a) ? 120 : 300;
      const Ee = crossing(Es + 0.3, (target + 12) % 360);      // Ekadashi ends = Dvadashi begins
      const De = crossing(Ee + 0.3, (target + 24) % 360);      // Dvadashi ends
      const lm = lunarMonth(Es);
      out.push({ Es, Ee, De, shukla: target === 120, month: lm.month, adhika: lm.adhika });
      cur = Ee + 1.5;
    }
    return out;
  }

  // ── Sunrise / sunset per local civil day (+ tithi / nakshatra at the key moments) ──
  const NSPAN = 360 / 27;
  const tithiOrd = jd => Math.floor(elong(jd) / 12);                         // 0..29
  const nakIdx = jd => Math.floor(moonLongSid(jd) / NSPAN) % 27;
  function nakEnd(jd) {                                                       // when the Moon leaves the nakshatra it is in at jd
    const target = ((nakIdx(jd) + 1) % 27) * NSPAN;
    let lo = jd, hi = jd + 1.5;
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; norm(moonLongSid(m) - target) < 180 ? hi = m : lo = m; }
    return (lo + hi) / 2;
  }
  const dayCache = new Map();
  function dayInfo(noon, lat, lng) {
    const key = noon.getFullYear() + '-' + noon.getMonth() + '-' + noon.getDate() + '|' + lat.toFixed(3) + '|' + lng.toFixed(3);
    if (dayCache.has(key)) return dayCache.get(key);
    const t = SunCalc.getTimes(noon, lat, lng);
    let sr = t.sunrise, ss = t.sunset;
    if (!sr || isNaN(+sr)) sr = new Date(+noon - 6 * 3600e3);
    if (!ss || isNaN(+ss)) ss = new Date(+noon + 6 * 3600e3);
    const o = { date: noon, srD: sr, ssD: ss, sr: dateToJD(sr), ss: dateToJD(ss), arun: dateToJD(new Date(+sr - 96 * 60000)) };  // Arunodaya = 96 min before sunrise
    o.T = tithiOrd(o.sr); o.A = tithiOrd(o.arun); o.Ts = tithiOrd(o.ss); o.nk = nakIdx(o.sr);
    if (dayCache.size > 400) dayCache.clear();
    dayCache.set(key, o);
    return o;
  }

  // ── Names ───────────────────────────────────────────────────
  const MONTHS = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashvin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];
  // [Shukla, Krishna] per Amanta month
  const EN = [['Kamada', 'Varuthini'], ['Mohini', 'Apara'], ['Nirjala', 'Yogini'], ['Devshayani', 'Kamika'], ['Putrada (Shravana)', 'Aja'], ['Parsva (Parivartini)', 'Indira'],
    ['Papankusha', 'Rama'], ['Prabodhini (Devutthani)', 'Utpanna'], ['Mokshada', 'Saphala'], ['Pausha Putrada (Vaikuntha)', 'Shattila'], ['Jaya (Bhaimi)', 'Vijaya'], ['Amalaki', 'Papmochani']];
  const HI = [['कामदा', 'वरूथिनी'], ['मोहिनी', 'अपरा'], ['निर्जला', 'योगिनी'], ['देवशयनी', 'कामिका'], ['पुत्रदा', 'अजा'], ['परिवर्तिनी', 'इंदिरा'],
    ['पापांकुशा', 'रमा'], ['प्रबोधिनी', 'उत्पन्ना'], ['मोक्षदा', 'सफला'], ['पौष पुत्रदा', 'षट्तिला'], ['जया', 'विजया'], ['आमलकी', 'पापमोचनी']];
  const BN = [['কামদা', 'বরূথিনী'], ['মোহিনী', 'অপরা'], ['নির্জলা', 'যোগিনী'], ['দেবশয়নী', 'কামিকা'], ['পুত্রদা', 'অজা'], ['পরিবর্তিনী', 'ইন্দিরা'],
    ['পাপাঙ্কুশা', 'রমা'], ['প্রবোধিনী', 'উৎপন্না'], ['মোক্ষদা', 'সফলা'], ['পৌষ পুত্রদা', 'ষটতিলা'], ['জয়া', 'বিজয়া'], ['আমলকী', 'পাপমোচনী']];
  const ADH = { en: ['Padmini', 'Parama'], hi: ['पद्मिनी', 'परमा'], bn: ['পদ্মিনী', 'পরমা'] };
  const NAKSHATRA = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];

  // ── Language: every explanation follows the app's Bangla / Hindi selector (English = fallback / tests) ──
  let LG = 'en';
  const LOC = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-BD' };
  const nf = n => Number(n).toLocaleString(LOC[LG]);
  const sd = d => d.toLocaleDateString(LOC[LG], { day: 'numeric', month: 'short' });
  const sdw = d => d.toLocaleDateString(LOC[LG], { weekday: 'short', day: 'numeric', month: 'short' });
  const TNL = {
    en: ['Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Amavasya'],
    hi: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा', 'अमावस्या'],
    bn: ['প্রতিপদা', 'দ্বিতীয়া', 'তৃতীয়া', 'চতুর্থী', 'পঞ্চমী', 'ষষ্ঠী', 'সপ্তমী', 'অষ্টমী', 'নবমী', 'দশমী', 'একাদশী', 'দ্বাদশী', 'ত্রয়োদশী', 'চতুর্দশী', 'পূর্ণিমা', 'অমাবস্যা']
  };
  function tn(o) { const p = o % 15, a = TNL[LG] || TNL.en; return p === 14 ? (o < 15 ? a[14] : a[15]) : a[p]; }
  const NAKL = {
    hi: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वभाद्रपद', 'उत्तरभाद्रपद', 'रेवती'],
    bn: ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা', 'মঘা', 'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা', 'মূলা', 'পূর্বাষাঢ়া', 'উত্তরাষাঢ়া', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী']
  };
  const nakName = i => (NAKL[LG] || NAKSHATRA)[i];
  // Mahadvadashi names
  const KN = {
    en: { Vijaya: 'Vijaya', Jaya: 'Jaya', Jayanti: 'Jayanti', Papanashini: 'Papanashini', vyanjuli: 'Vyanjuli', paksha: 'Pakshavardhini', unmilani: 'Unmilani', trisparsha: 'Trisparsha', viddha: 'Dashami-viddha' },
    hi: { Vijaya: 'विजया', Jaya: 'जया', Jayanti: 'जयंती', Papanashini: 'पापनाशिनी', vyanjuli: 'व्यंजुली', paksha: 'पक्षवर्धिनी', unmilani: 'उन्मीलनी', trisparsha: 'त्रिस्पर्शा', viddha: 'दशमी-विद्धा' },
    bn: { Vijaya: 'বিজয়া', Jaya: 'জয়া', Jayanti: 'জয়ন্তী', Papanashini: 'পাপনাশিনী', vyanjuli: 'ব্যঞ্জুলী', paksha: 'পক্ষবর্ধিনী', unmilani: 'উন্মিলনী', trisparsha: 'ত্রিস্পর্শা', viddha: 'দশমী-বিদ্ধা' }
  };
  const MDS = { en: 'Mahadvadashi', hi: 'महाद्वादशी', bn: 'মহাদ্বাদশী' };
  function mdLabel(m) { return !m ? '' : (KN[LG] || KN.en)[m.kind === 'maha' ? m.name : m.kind]; }
  // Full localized name, e.g. "Vyanjuli Mahadvadashi" / "ব্যঞ্জুলী মহাদ্বাদশী"
  function kindFull(kind, md) {
    const k = KN[LG] || KN.en, M = MDS[LG] || MDS.en;
    if (kind === 'viddha') return k.viddha;
    if (kind === 'maha') return k[md ? md.name : 'Vijaya'] + ' ' + M;
    if (kind === 'unmilani-trisparsha') return k.unmilani + '-' + k.trisparsha + ' ' + M;
    return (k[kind] || kind) + ' ' + M;
  }
  function fDT(jd, mode) { const d = jdToDate(jd); return sd(d) + ', ' + fTjd(jd, mode); }

  const I = {
    en: {
      def_viddha: 'A Dashami-viddha Ekadashi is one where Dashami is still running at Arunodaya (the 96 minutes before sunrise), or where Ekadashi begins only after that. Hari Bhakti Vilasa does not allow the fast on such an Ekadashi; the fast is kept on Dvadashi instead.',
      def_unmilani: 'Unmilani Mahadvadashi: Ekadashi touches two sunrises in a row (it lasts longer than one sunrise-to-sunrise day). Vaishnavas fast on the second day.',
      def_vyanjuli: 'Vyanjuli Mahadvadashi: Dvadashi touches two sunrises in a row, while the Ekadashi before it was already clean at Arunodaya. The fast is kept on the first Dvadashi day, not on Ekadashi.',
      def_trisparsha: 'Trisparsha Mahadvadashi: one sunrise-to-sunrise day touches all three tithis, Ekadashi, Dvadashi and Trayodashi. The fast is kept on that day.',
      def_paksha: 'Pakshavardhini Mahadvadashi: the Purnima or Amavasya that follows touches two sunrises, so the paksha "grows" by a day. The fast is kept on Dvadashi instead of Ekadashi.',
      def_maha: (name, nak) => 'Nakshatra Mahadvadashi: when Shukla Dvadashi coincides with a particular nakshatra it becomes a Mahadvadashi (Shravana = Vijaya, Punarvasu = Jaya, Rohini = Jayanti, Pushya = Papanashini). Here it is ' + name + ' (' + nak + '). The fast is kept on this Dvadashi instead of Ekadashi.',
      defTitle: n => 'What is ' + n + '?', dataTitle: 'Why it applies here (actual data)',
      whyMaha: 'Why is this a Mahadvadashi?', whyViddha: 'Dashami-viddha: Ekadashi skipped, fast on Dvadashi', whyWin: 'Why this Parana window?', timing: 'Tithi and timing details',
      viddhaSkip: (d, arun, tA, es, ov, sr) => 'Dashami-viddha: ' + d + ' is NOT kept. Arunodaya (96 min before sunrise) was ' + arun + ' and the tithi then was still ' + tA + '. Ekadashi began only at ' + es + ', ' + ov + ' min after Arunodaya started (sunrise ' + sr + ' already finds Ekadashi). Dashami touching the Arunodaya window is the dosha (Dashami-viddha). Hari Bhakti Vilasa requires Ekadashi to be running already at Arunodaya, so this Ekadashi is not observed and the fast moves to Dvadashi.',
      unmilaniSkip: (d, s1, s2, es, ee) => 'Unmilani: ' + d + ' is skipped. Ekadashi is at sunrise here (' + s1 + ') and still at the next sunrise (' + s2 + '). It runs ' + es + ' to ' + ee + ', longer than one sunrise-to-sunrise day, so Vaishnavas fast on the 2nd day.',
      mahaSkip: (d, dn, nm) => d + ' is skipped: the next day, ' + dn + ', is a ' + nm + ' (reason below). When a Mahadvadashi follows, it replaces the Ekadashi fast.',
      kUnmilani: (d1, s1, tA, d2, s2, es, ee) => 'Unmilani Mahadvadashi: Ekadashi is at sunrise on ' + d1 + ' (' + s1 + ', Arunodaya tithi ' + tA + ') and again on ' + d2 + ' (' + s2 + '). It runs ' + es + ' to ' + ee + '. Fast on the 2nd day.',
      kTrisparsha: (sF, dF, tF, sN, dN, tN, ee, de) => 'Trisparsha Mahadvadashi: the sunrise-to-sunrise day from ' + sF + ' on ' + dF + ' (tithi ' + tF + ') to ' + sN + ' on ' + dN + ' (tithi ' + tN + ') holds Ekadashi (ends ' + ee + '), all of Dvadashi (' + ee + ' to ' + de + ') and the start of Trayodashi. Three tithis touch one day.',
      kVyanjuli: (d1, s1, d2, s2, ee, de, tA, tT) => 'Vyanjuli Mahadvadashi: Dvadashi is at sunrise on ' + d1 + ' (' + s1 + ') and again on ' + d2 + ' (' + s2 + '); it runs ' + ee + ' to ' + de + '. The day before, Ekadashi was already running at Arunodaya (' + tA + ') and at sunrise (' + tT + '), so that Ekadashi is clean but Dvadashi is the day to fast.',
      kPaksha: (tithi, ps, pe, srs, dF, sF) => 'Pakshavardhini Mahadvadashi: the coming ' + tithi + ' runs ' + ps + ' to ' + pe + ' and covers two sunrises (' + srs + '), so the paksha gains a day. Fast on Dvadashi (' + dF + ', sunrise ' + sF + ') instead of Ekadashi.',
      srOn: (tm, dt) => tm + ' on ' + dt, and: ' and ',
      kMaha: (name, d, s1, nak, s2, ne) => name + ': Shukla Dvadashi is at sunrise on ' + d + ' (' + s1 + ') with the Moon in ' + nak + ', and the Moon is still in ' + nak + ' at the next sunrise (' + s2 + '). ' + nak + ' ends ' + ne + '.',
      kMahaSS: tTs => ' Dvadashi is also still current at sunset (' + tTs + ').', kMahaEnd: ' This fast replaces the Ekadashi fast.',
      kViddhaNoSkip: (es, ee, d, arun, sr, tA) => 'Dashami-viddha: Ekadashi runs only ' + es + ' to ' + ee + ', so it never touches a sunrise. On ' + d + ' Arunodaya (' + arun + ') and sunrise (' + sr + ') both still find ' + tA + '. Ekadashi that begins after Arunodaya is Dashami-viddha, so it cannot be kept (Hari Bhakti Vilasa) and the fast moves to Dvadashi.',
      kViddhaFast: (d, sr, tT) => 'Dvadashi fast: because Ekadashi was Dashami-viddha (above), the fast is on Dvadashi, ' + d + ' (sunrise ' + sr + ', tithi at sunrise ' + tT + ').',
      mahaBefore: (n, nak) => 'For ' + n + ', Parana is taken before ' + nak + ' ends.',
      mahaWait: (n, nak) => 'For ' + n + ', Parana waits until ' + nak + ' has ended (if that falls inside the window).',
      nullNak: nak => nak + ' ends after the one-third-of-daylight mark, so that limit is waived: break the fast any time after ' + nak + ' ends.',
      sm1: 'Ekadashi starts after one sunrise and ends before the next; it is observed on the day it falls.',
      sm2: 'Ekadashi touches two sunrises. The Smarta fast is on the 1st day (Vaishnavas fast on the 2nd).',
      sm3: 'Dvadashi ends before sunrise, so break the fast after sunrise (Trayodashi).',
      sm4: 'Hari Vasara ends after Pratahkal. This is the earliest permitted time; Madhyahna parana is accepted only when unavoidable.',
      sm5: 'Dvadashi begins late on this day, so parana falls in the afternoon.',
      smPratah: 'Smarta window: Pratahkal (first fifth of the day), outside Hari Vasara.', smLate: 'Madhyahna / afternoon window, used only because Hari Vasara ends late.',
      gcal: 'Vaishnava (GCAL / ISKCON) window: from sunrise or the end of Hari Vasara until Dvadashi ends or one-third of daylight, whichever is first.', gcalAfter: 'Break the fast after this time (Dvadashi window ends later in the day).',
      b1: (x, d) => 'Ekadashi begins within ' + x + ' min of Arunodaya on ' + d + ', so this call is borderline. Please confirm with your panchang.',
      b2: d => 'A tithi change falls within 6 minutes of sunrise on ' + d + '. Please confirm with your panchang.',
      srTxt_sr: 'sunrise on the Parana day (Parana is never before sunrise)', srTxt_hv: 'Hari Vasara (the first quarter of Dvadashi) ends then, and Parana is not allowed inside it', srTxt_nak: 'the Mahadvadashi nakshatra ends then, and Parana waits for it to pass',
      erTxt_dv: 'Dvadashi ends then, and Parana must be completed within Dvadashi', erTxt_third: 'one-third of the daylight is over then (the Vaishnava limit)', erTxt_tr: 'Trayodashi ends then (the fast was on Dvadashi, so Parana is in Trayodashi)',
      erTxt_pratah: 'Pratahkal (the first fifth of the day) ends then', erTxt_madh: 'Madhyahna (the first three-fifths of the day) ends then', erTxt_ss: 'sunset', erTxt_nak: 'the nakshatra ends then (for Vijaya and Jayanti, Parana is taken before it ends)',
      lblSr: 'Sunrise on Parana day', lblHv: 'Hari Vasara ends', lblNak: n => n + ' nakshatra ends', lblDv: 'Dvadashi ends', lblThird: 'One-third of daylight ends', lblTr: 'Trayodashi ends',
      lblPr: 'Pratahkal ends (first fifth of daylight)', lblMad: 'Madhyahna ends (first three-fifths of daylight)', lblSs: 'Sunset',
      opens: (tm, why) => 'Opens ' + tm + ': ' + why + '. ', earliest: 'the earliest allowed time', closes: (tm, why) => 'Closes ' + tm + ': ' + why + '.', limitType: 'the limit for this type',
      capBehind: (l, tm) => 'The usual limit (' + l.toLowerCase() + ', ' + tm + ') is already behind this, so there is no closing time. Break the fast any time after it opens.', noLimit: 'No closing limit falls later in the day.',
      efOpen: 'Window opens here', efOver: 'Already over, so no delay', efNA: 'Not applied for this type', efClose: 'Window closes here', efBefore: 'Over before the window opens', efLater: 'Later, so not the limit',
      fastMaha: 'Fast (Mahadvadashi)', fastDv: 'Fast (Dvadashi)', fastEk: 'Fast (upavasa)', paranaLbl: 'Parana', shukla: 'Shukla', krishna: 'Krishna', bViddha: 'Dashami-viddha: fast on Dvadashi', bTwo: 'Ekadashi on two days',
      tEk: 'Ekadashi tithi', tDv: 'Dvadashi tithi', tHv: 'Hari Vasara ends', tFastSr: 'Fast day sunrise', tAru: 'Arunodaya', tParSr: 'Parana day sunrise / sunset', tThird: 'One-third of daylight ends', tPrat: 'Pratahkal ends',
      hDay: 'Day', hAru: 'Arunodaya (−96 min)', hSr: 'Sunrise', hNak: 'nakshatra', legend: '🌅 fast day · 🍚 Parana day. Tithi shown is the one running at that moment.',
      relToday: 'Fasting today', relTom: 'Tomorrow', relIn: n => 'In ' + n + ' days', relPT: 'Parana today', relPY: 'Parana was yesterday',
      hintV: 'Vaishnava: follows the Gaurabda Calendar (Hari Bhakti Vilasa) rules used by ISKCON: Arunodaya test, Mahadvadashis, Hari Vasara.',
      hintS: 'Smarta (simplified): the day on which Ekadashi is present at sunrise, parana in Pratahkal. Dharma Sindhu refinements are not applied.',
      foot: 'Computed with Lahiri-sidereal Sun and Moon positions for your location; times are in this device’s time zone. Traditions and local panchangs can differ by a day, so please confirm with your guru or sampraday calendar.'
    },
    hi: {
      def_viddha: 'दशमी-विद्धा एकादशी वह है जिसमें अरुणोदय (सूर्योदय से पहले के 96 मिनट) के समय भी दशमी तिथि चल रही हो, या एकादशी उसके बाद शुरू हो। हरिभक्तिविलास के अनुसार ऐसी एकादशी में उपवास नहीं किया जाता; उपवास द्वादशी को होता है।',
      def_unmilani: 'उन्मीलनी महाद्वादशी: जब एकादशी तिथि लगातार दो सूर्योदयों को स्पर्श करे (एक सूर्योदय से अगले सूर्योदय के दिन से अधिक चले)। वैष्णव दूसरे दिन उपवास करते हैं।',
      def_vyanjuli: 'व्यंजुली महाद्वादशी: जब द्वादशी तिथि लगातार दो सूर्योदयों को स्पर्श करे और उससे पहले की एकादशी अरुणोदय में शुद्ध (चल रही) हो। उपवास एकादशी को नहीं, पहले द्वादशी वाले दिन किया जाता है।',
      def_trisparsha: 'त्रिस्पर्शा महाद्वादशी: जब एक सूर्योदय से अगले सूर्योदय तक के एक ही दिन में एकादशी, द्वादशी और त्रयोदशी, तीनों तिथियाँ स्पर्श करें। उपवास उसी दिन होता है।',
      def_paksha: 'पक्षवर्धिनी महाद्वादशी: जब आगे आने वाली पूर्णिमा या अमावस्या दो सूर्योदयों को स्पर्श करे, यानी पक्ष एक दिन बढ़ जाए। उपवास एकादशी की जगह द्वादशी को होता है।',
      def_maha: (name, nak) => 'नक्षत्र महाद्वादशी: शुक्ल द्वादशी के साथ विशेष नक्षत्र का योग होने पर महाद्वादशी बनती है (श्रवण = विजया, पुनर्वसु = जया, रोहिणी = जयंती, पुष्य = पापनाशिनी)। यहाँ ' + name + ' (' + nak + ') है। उपवास एकादशी की जगह इस द्वादशी को होता है।',
      defTitle: n => n + ' क्या है?', dataTitle: 'यहाँ यह क्यों लागू है (वास्तविक आँकड़े)',
      whyMaha: 'यह महाद्वादशी क्यों है?', whyViddha: 'दशमी-विद्धा: एकादशी छोड़ी, उपवास द्वादशी को', whyWin: 'यह पारण समय क्यों?', timing: 'तिथि और समय का विवरण',
      viddhaSkip: (d, arun, tA, es, ov, sr) => 'दशमी-विद्धा: ' + d + ' की एकादशी ग्राह्य नहीं है। अरुणोदय (सूर्योदय से 96 मिनट पहले) ' + arun + ' पर था और तब भी तिथि ' + tA + ' थी। एकादशी ' + es + ' पर ही शुरू हुई, यानी अरुणोदय शुरू होने के ' + ov + ' मिनट बाद (सूर्योदय ' + sr + ' पर एकादशी मिलती है)। अरुणोदय में दशमी का स्पर्श ही यहाँ दोष है (दशमी-विद्धा)। हरिभक्तिविलास के अनुसार अरुणोदय में एकादशी पहले से चल रही होनी चाहिए, इसलिए इस एकादशी का पालन नहीं होता और उपवास द्वादशी को होता है।',
      unmilaniSkip: (d, s1, s2, es, ee) => 'उन्मीलनी: ' + d + ' छोड़ा गया। यहाँ सूर्योदय (' + s1 + ') पर एकादशी है और अगले सूर्योदय (' + s2 + ') पर भी है। यह ' + es + ' से ' + ee + ' तक चलती है, यानी एक सूर्योदय-से-सूर्योदय के दिन से लंबी, इसलिए वैष्णव दूसरे दिन उपवास करते हैं।',
      mahaSkip: (d, dn, nm) => d + ' छोड़ा गया: अगला दिन ' + dn + ' ' + nm + ' है (कारण नीचे)। महाद्वादशी आने पर वह एकादशी के उपवास का स्थान ले लेती है।',
      kUnmilani: (d1, s1, tA, d2, s2, es, ee) => 'उन्मीलनी महाद्वादशी: एकादशी ' + d1 + ' के सूर्योदय (' + s1 + ', अरुणोदय में तिथि ' + tA + ') पर है और ' + d2 + ' (' + s2 + ') पर फिर से है। यह ' + es + ' से ' + ee + ' तक चलती है। उपवास दूसरे दिन।',
      kTrisparsha: (sF, dF, tF, sN, dN, tN, ee, de) => 'त्रिस्पर्शा महाद्वादशी: ' + dF + ' को ' + sF + ' (तिथि ' + tF + ') से ' + dN + ' को ' + sN + ' (तिथि ' + tN + ') तक के सूर्योदय-से-सूर्योदय दिन में एकादशी (' + ee + ' पर समाप्त), पूरी द्वादशी (' + ee + ' से ' + de + ') और त्रयोदशी का आरंभ, तीनों आते हैं। तीन तिथियाँ एक दिन को स्पर्श करती हैं।',
      kVyanjuli: (d1, s1, d2, s2, ee, de, tA, tT) => 'व्यंजुली महाद्वादशी: द्वादशी ' + d1 + ' के सूर्योदय (' + s1 + ') पर है और ' + d2 + ' (' + s2 + ') पर फिर से है; यह ' + ee + ' से ' + de + ' तक चलती है। एक दिन पहले अरुणोदय (' + tA + ') और सूर्योदय (' + tT + ') दोनों में एकादशी चल रही थी, यानी वह एकादशी शुद्ध है, पर उपवास द्वादशी को करना है।',
      kPaksha: (tithi, ps, pe, srs, dF, sF) => 'पक्षवर्धिनी महाद्वादशी: आने वाली ' + tithi + ' ' + ps + ' से ' + pe + ' तक रहती है और दो सूर्योदयों (' + srs + ') को स्पर्श करती है, इसलिए पक्ष एक दिन बढ़ जाता है। एकादशी की जगह द्वादशी (' + dF + ', सूर्योदय ' + sF + ') को उपवास।',
      srOn: (tm, dt) => dt + ' को ' + tm, and: ' और ',
      kMaha: (name, d, s1, nak, s2, ne) => name + ': शुक्ल द्वादशी ' + d + ' के सूर्योदय (' + s1 + ') पर है और चंद्रमा ' + nak + ' नक्षत्र में है; अगले सूर्योदय (' + s2 + ') पर भी चंद्रमा ' + nak + ' में ही है। ' + nak + ' ' + ne + ' को समाप्त होता है।',
      kMahaSS: tTs => ' सूर्यास्त पर भी द्वादशी (' + tTs + ') चल रही है।', kMahaEnd: ' यह उपवास एकादशी के उपवास का स्थान लेता है।',
      kViddhaNoSkip: (es, ee, d, arun, sr, tA) => 'दशमी-विद्धा: एकादशी केवल ' + es + ' से ' + ee + ' तक रहती है, इसलिए यह किसी भी सूर्योदय को स्पर्श नहीं करती। ' + d + ' को अरुणोदय (' + arun + ') और सूर्योदय (' + sr + ') दोनों पर ' + tA + ' ही थी। जो एकादशी अरुणोदय के बाद शुरू हो वह दशमी-विद्धा है, इसलिए उसका पालन नहीं हो सकता (हरिभक्तिविलास) और उपवास द्वादशी को होता है।',
      kViddhaFast: (d, sr, tT) => 'द्वादशी का उपवास: क्योंकि एकादशी दशमी-विद्धा थी (ऊपर), उपवास द्वादशी को ' + d + ' (सूर्योदय ' + sr + ', सूर्योदय पर तिथि ' + tT + ') है।',
      mahaBefore: (n, nak) => n + ' में पारण ' + nak + ' समाप्त होने से पहले किया जाता है।',
      mahaWait: (n, nak) => n + ' में पारण ' + nak + ' समाप्त होने के बाद किया जाता है (यदि वह समय-सीमा के भीतर आए)।',
      nullNak: nak => nak + ' दिन के एक-तिहाई भाग के बाद समाप्त होता है, इसलिए वह सीमा लागू नहीं होती: ' + nak + ' समाप्त होने के बाद किसी भी समय पारण करें।',
      sm1: 'एकादशी एक सूर्योदय के बाद शुरू होकर अगले सूर्योदय से पहले समाप्त हो जाती है; इसलिए यह जिस दिन पड़ती है उसी दिन मानी जाती है।',
      sm2: 'एकादशी दो सूर्योदयों को स्पर्श करती है। स्मार्त उपवास पहले दिन होता है (वैष्णव दूसरे दिन करते हैं)।',
      sm3: 'द्वादशी सूर्योदय से पहले समाप्त हो जाती है, इसलिए सूर्योदय के बाद (त्रयोदशी में) पारण करें।',
      sm4: 'हरिवासर प्रातःकाल के बाद समाप्त होता है। यह सबसे जल्दी अनुमत समय है; मध्याह्न में पारण केवल अपरिहार्य होने पर मान्य है।',
      sm5: 'इस दिन द्वादशी देर से शुरू होती है, इसलिए पारण दोपहर बाद पड़ता है।',
      smPratah: 'स्मार्त समय: प्रातःकाल (दिन का पहला पाँचवाँ भाग), हरिवासर के बाहर।', smLate: 'मध्याह्न/अपराह्न समय, केवल इसलिए कि हरिवासर देर से समाप्त होता है।',
      gcal: 'वैष्णव (GCAL / ISKCON) समय: सूर्योदय या हरिवासर समाप्त होने से लेकर द्वादशी समाप्त होने या दिन के एक-तिहाई भाग तक, जो पहले हो।', gcalAfter: 'इस समय के बाद पारण करें (द्वादशी की सीमा दिन में बाद में समाप्त होती है)।',
      b1: (x, d) => d + ' को एकादशी अरुणोदय के ' + x + ' मिनट के भीतर शुरू होती है, इसलिए यह निर्णय सीमारेखा पर है। कृपया अपने पंचांग से पुष्टि करें।',
      b2: d => d + ' को तिथि परिवर्तन सूर्योदय के ' + nf(6) + ' मिनट के भीतर है। कृपया अपने पंचांग से पुष्टि करें।',
      srTxt_sr: 'पारण-दिवस का सूर्योदय (पारण सूर्योदय से पहले कभी नहीं होता)', srTxt_hv: 'तब हरिवासर (द्वादशी का पहला चौथाई भाग) समाप्त होता है, और उसके भीतर पारण नहीं होता', srTxt_nak: 'तब महाद्वादशी का नक्षत्र समाप्त होता है, और पारण उसके बीतने की प्रतीक्षा करता है',
      erTxt_dv: 'तब द्वादशी समाप्त होती है, और पारण द्वादशी के भीतर ही पूरा करना होता है', erTxt_third: 'तब तक दिन का एक-तिहाई भाग बीत जाता है (वैष्णव सीमा)', erTxt_tr: 'तब त्रयोदशी समाप्त होती है (उपवास द्वादशी को था, इसलिए पारण त्रयोदशी में)',
      erTxt_pratah: 'तब प्रातःकाल (दिन का पहला पाँचवाँ भाग) समाप्त होता है', erTxt_madh: 'तब मध्याह्न (दिन के पहले तीन-पाँचवें भाग) समाप्त होता है', erTxt_ss: 'सूर्यास्त', erTxt_nak: 'तब नक्षत्र समाप्त होता है (विजया और जयंती में पारण उससे पहले किया जाता है)',
      lblSr: 'पारण-दिवस का सूर्योदय', lblHv: 'हरिवासर समाप्त', lblNak: n => n + ' नक्षत्र समाप्त', lblDv: 'द्वादशी समाप्त', lblThird: 'दिन का एक-तिहाई भाग समाप्त', lblTr: 'त्रयोदशी समाप्त',
      lblPr: 'प्रातःकाल समाप्त (दिन का पहला पाँचवाँ भाग)', lblMad: 'मध्याह्न समाप्त (दिन के पहले तीन-पाँचवें भाग)', lblSs: 'सूर्यास्त',
      opens: (tm, why) => tm + ' से शुरू: ' + why + '। ', earliest: 'सबसे जल्दी अनुमत समय', closes: (tm, why) => tm + ' पर समाप्त: ' + why + '।', limitType: 'इस प्रकार की सीमा',
      capBehind: (l, tm) => 'सामान्य सीमा (' + l + ', ' + tm + ') इससे पहले ही बीत चुकी है, इसलिए कोई अंतिम समय नहीं है। शुरू होने के बाद किसी भी समय पारण करें।', noLimit: 'दिन में आगे कोई अंतिम सीमा नहीं आती।',
      efOpen: 'समय-सीमा यहाँ से शुरू', efOver: 'पहले ही बीत चुका, इसलिए देरी नहीं', efNA: 'इस प्रकार में लागू नहीं', efClose: 'समय-सीमा यहाँ समाप्त', efBefore: 'समय-सीमा शुरू होने से पहले ही समाप्त', efLater: 'बाद में है, इसलिए सीमा नहीं',
      fastMaha: 'उपवास (महाद्वादशी)', fastDv: 'उपवास (द्वादशी)', fastEk: 'उपवास', paranaLbl: 'पारण', shukla: 'शुक्ल', krishna: 'कृष्ण', bViddha: 'दशमी-विद्धा: उपवास द्वादशी को', bTwo: 'दो दिन एकादशी',
      tEk: 'एकादशी तिथि', tDv: 'द्वादशी तिथि', tHv: 'हरिवासर समाप्त', tFastSr: 'उपवास-दिवस का सूर्योदय', tAru: 'अरुणोदय', tParSr: 'पारण-दिवस सूर्योदय / सूर्यास्त', tThird: 'दिन का एक-तिहाई भाग समाप्त', tPrat: 'प्रातःकाल समाप्त',
      hDay: 'दिन', hAru: 'अरुणोदय (−96 मिनट)', hSr: 'सूर्योदय', hNak: 'नक्षत्र', legend: '🌅 उपवास-दिवस · 🍚 पारण-दिवस। दिखाई गई तिथि उस क्षण चल रही तिथि है।',
      relToday: 'आज उपवास', relTom: 'कल', relIn: n => n + ' दिन में', relPT: 'पारण आज', relPY: 'पारण कल था',
      hintV: 'वैष्णव: ISKCON में प्रयुक्त गौराब्द पंचांग (हरिभक्तिविलास) के नियम: अरुणोदय परीक्षा, महाद्वादशी, हरिवासर।',
      hintS: 'स्मार्त (सरल): जिस दिन सूर्योदय पर एकादशी हो उसी दिन उपवास, पारण प्रातःकाल में। धर्मसिंधु के सूक्ष्म नियम लागू नहीं किए गए हैं।',
      foot: 'आपके स्थान के लिए लाहिरी-सिडेरियल सूर्य-चंद्र स्थितियों से गणना; समय इस डिवाइस के समय-क्षेत्र में हैं। परंपराओं और स्थानीय पंचांगों में एक दिन का अंतर हो सकता है, कृपया अपने गुरु या संप्रदाय के पंचांग से पुष्टि करें।'
    },
    bn: {
      def_viddha: 'দশমী-বিদ্ধা একাদশী হল সেই একাদশী, যেখানে অরুণোদয়ের (সূর্যোদয়ের আগের ৯৬ মিনিট) সময়ও দশমী তিথি চলতে থাকে, অথবা একাদশী তার পরে শুরু হয়। হরিভক্তিবিলাস অনুসারে এমন একাদশীতে উপবাস করা হয় না; উপবাস করা হয় দ্বাদশীতে।',
      def_unmilani: 'উন্মিলনী মহাদ্বাদশী: একাদশী তিথি যখন পরপর দুটি সূর্যোদয়কে স্পর্শ করে (এক সূর্যোদয় থেকে পরের সূর্যোদয়ের দিনের চেয়ে বেশি স্থায়ী হয়)। বৈষ্ণবেরা দ্বিতীয় দিনে উপবাস করেন।',
      def_vyanjuli: 'ব্যঞ্জুলী মহাদ্বাদশী: দ্বাদশী তিথি যখন পরপর দুটি সূর্যোদয়কে স্পর্শ করে এবং তার আগের একাদশী অরুণোদয়ে শুদ্ধ (চলমান) থাকে। উপবাস একাদশীতে নয়, প্রথম দ্বাদশীর দিনে করা হয়।',
      def_trisparsha: 'ত্রিস্পর্শা মহাদ্বাদশী: এক সূর্যোদয় থেকে পরের সূর্যোদয় পর্যন্ত একই দিনে একাদশী, দ্বাদশী ও ত্রয়োদশী, তিনটি তিথিই স্পর্শ করে। উপবাস সেই দিনেই।',
      def_paksha: 'পক্ষবর্ধিনী মহাদ্বাদশী: পরবর্তী পূর্ণিমা বা অমাবস্যা পরপর দুটি সূর্যোদয়কে স্পর্শ করে, অর্থাৎ পক্ষ একদিন বেড়ে যায়। একাদশীর বদলে দ্বাদশীতে উপবাস।',
      def_maha: (name, nak) => 'নক্ষত্র মহাদ্বাদশী: শুক্লা দ্বাদশীর সঙ্গে বিশেষ নক্ষত্র যুক্ত হলে মহাদ্বাদশী হয় (শ্রবণা = বিজয়া, পুনর্বসু = জয়া, রোহিণী = জয়ন্তী, পুষ্যা = পাপনাশিনী)। এখানে ' + name + ' (' + nak + ')। একাদশীর বদলে এই দ্বাদশীতে উপবাস।',
      defTitle: n => n + ' কী?', dataTitle: 'এখানে কেন প্রযোজ্য (প্রকৃত তথ্য)',
      whyMaha: 'এটি মহাদ্বাদশী কেন?', whyViddha: 'দশমী-বিদ্ধা: একাদশী বাদ, উপবাস দ্বাদশীতে', whyWin: 'এই পারণের সময় কেন?', timing: 'তিথি ও সময়ের বিবরণ',
      viddhaSkip: (d, arun, tA, es, ov, sr) => 'দশমী-বিদ্ধা: ' + d + ' তারিখের একাদশী গ্রহণযোগ্য নয়। অরুণোদয় (সূর্যোদয়ের ৯৬ মিনিট আগে) ছিল ' + arun + ', তখনও তিথি ছিল ' + tA + '। একাদশী শুরু হয়েছে মাত্র ' + es + '-এ, অর্থাৎ অরুণোদয় শুরুর ' + ov + ' মিনিট পরে (সূর্যোদয় ' + sr + '-এ একাদশী পাওয়া যায়)। অরুণোদয়ে দশমীর স্পর্শই এখানে দোষ (দশমী-বিদ্ধা)। হরিভক্তিবিলাস অনুসারে অরুণোদয়ে একাদশী আগে থেকেই চলমান থাকতে হয়, তাই এই একাদশী পালন করা হয় না; উপবাস দ্বাদশীতে।',
      unmilaniSkip: (d, s1, s2, es, ee) => 'উন্মিলনী: ' + d + ' বাদ দেওয়া হয়েছে। এই দিনের সূর্যোদয়ে (' + s1 + ') একাদশী আছে, পরের সূর্যোদয়েও (' + s2 + ') আছে। এটি চলে ' + es + ' থেকে ' + ee + ' পর্যন্ত, অর্থাৎ এক সূর্যোদয়-থেকে-সূর্যোদয় দিনের চেয়ে বেশি, তাই বৈষ্ণবেরা দ্বিতীয় দিনে উপবাস করেন।',
      mahaSkip: (d, dn, nm) => d + ' বাদ দেওয়া হয়েছে: পরের দিন ' + dn + ' ' + nm + ' (কারণ নিচে)। মহাদ্বাদশী এলে সেটি একাদশীর উপবাসের স্থান নেয়।',
      kUnmilani: (d1, s1, tA, d2, s2, es, ee) => 'উন্মিলনী মহাদ্বাদশী: একাদশী ' + d1 + '-এর সূর্যোদয়ে (' + s1 + ', অরুণোদয়ে তিথি ' + tA + ') আছে এবং ' + d2 + '-এও (' + s2 + ') আছে। এটি চলে ' + es + ' থেকে ' + ee + ' পর্যন্ত। উপবাস দ্বিতীয় দিনে।',
      kTrisparsha: (sF, dF, tF, sN, dN, tN, ee, de) => 'ত্রিস্পর্শা মহাদ্বাদশী: ' + dF + ' ' + sF + ' (তিথি ' + tF + ') থেকে ' + dN + ' ' + sN + ' (তিথি ' + tN + ') পর্যন্ত সূর্যোদয়-থেকে-সূর্যোদয় দিনে একাদশী (শেষ ' + ee + '), সম্পূর্ণ দ্বাদশী (' + ee + ' থেকে ' + de + ') এবং ত্রয়োদশীর শুরু, সবই আছে। তিনটি তিথি একটি দিনকে স্পর্শ করছে।',
      kVyanjuli: (d1, s1, d2, s2, ee, de, tA, tT) => 'ব্যঞ্জুলী মহাদ্বাদশী: দ্বাদশী ' + d1 + '-এর সূর্যোদয়ে (' + s1 + ') আছে এবং ' + d2 + '-এও (' + s2 + ') আছে; এটি চলে ' + ee + ' থেকে ' + de + ' পর্যন্ত। আগের দিন অরুণোদয়ে (' + tA + ') ও সূর্যোদয়ে (' + tT + ') একাদশী চলমান ছিল, অর্থাৎ সেই একাদশী শুদ্ধ, কিন্তু উপবাস দ্বাদশীতে।',
      kPaksha: (tithi, ps, pe, srs, dF, sF) => 'পক্ষবর্ধিনী মহাদ্বাদশী: আসন্ন ' + tithi + ' চলে ' + ps + ' থেকে ' + pe + ' পর্যন্ত এবং দুটি সূর্যোদয়কে (' + srs + ') স্পর্শ করে, তাই পক্ষ একদিন বেড়ে যায়। একাদশীর বদলে দ্বাদশীতে (' + dF + ', সূর্যোদয় ' + sF + ') উপবাস।',
      srOn: (tm, dt) => dt + ' ' + tm, and: ' ও ',
      kMaha: (name, d, s1, nak, s2, ne) => name + ': শুক্লা দ্বাদশী ' + d + '-এর সূর্যোদয়ে (' + s1 + ') আছে, তখন চাঁদ ' + nak + ' নক্ষত্রে; পরের সূর্যোদয়েও (' + s2 + ') চাঁদ ' + nak + '-তেই আছে। ' + nak + ' শেষ হয় ' + ne + '।',
      kMahaSS: tTs => ' সূর্যাস্তেও দ্বাদশী (' + tTs + ') চলমান।', kMahaEnd: ' এই উপবাস একাদশীর উপবাসের স্থান নেয়।',
      kViddhaNoSkip: (es, ee, d, arun, sr, tA) => 'দশমী-বিদ্ধা: একাদশী চলে শুধু ' + es + ' থেকে ' + ee + ' পর্যন্ত, তাই এটি কোনো সূর্যোদয়কেই স্পর্শ করে না। ' + d + ' অরুণোদয়ে (' + arun + ') এবং সূর্যোদয়ে (' + sr + ') দুই সময়েই ' + tA + ' ছিল। যে একাদশী অরুণোদয়ের পরে শুরু হয় তা দশমী-বিদ্ধা, তাই তা পালন করা যায় না (হরিভক্তিবিলাস) এবং উপবাস দ্বাদশীতে।',
      kViddhaFast: (d, sr, tT) => 'দ্বাদশীর উপবাস: একাদশী দশমী-বিদ্ধা হওয়ায় (উপরে), উপবাস দ্বাদশীতে ' + d + ' (সূর্যোদয় ' + sr + ', সূর্যোদয়ে তিথি ' + tT + ')।',
      mahaBefore: (n, nak) => n + '-এ পারণ ' + nak + ' শেষ হওয়ার আগে করা হয়।',
      mahaWait: (n, nak) => n + '-এ পারণ ' + nak + ' শেষ হওয়ার পরে করা হয় (যদি তা সময়সীমার মধ্যে পড়ে)।',
      nullNak: nak => nak + ' দিনের এক-তৃতীয়াংশ পেরিয়ে শেষ হয়, তাই সেই সীমা প্রযোজ্য নয়: ' + nak + ' শেষ হওয়ার পর যেকোনো সময় পারণ করুন।',
      sm1: 'একাদশী এক সূর্যোদয়ের পরে শুরু হয়ে পরের সূর্যোদয়ের আগেই শেষ হয়; তাই যেদিন পড়ে সেদিনই পালন করা হয়।',
      sm2: 'একাদশী দুটি সূর্যোদয়কে স্পর্শ করে। স্মার্ত উপবাস প্রথম দিনে (বৈষ্ণবেরা দ্বিতীয় দিনে করেন)।',
      sm3: 'দ্বাদশী সূর্যোদয়ের আগেই শেষ, তাই সূর্যোদয়ের পর (ত্রয়োদশীতে) পারণ করুন।',
      sm4: 'হরিবাসর প্রাতঃকালের পরে শেষ হয়। এটিই সবচেয়ে আগের অনুমোদিত সময়; মধ্যাহ্নে পারণ কেবল অপরিহার্য হলেই গ্রহণযোগ্য।',
      sm5: 'এই দিন দ্বাদশী দেরিতে শুরু হয়, তাই পারণ বিকেলে পড়ে।',
      smPratah: 'স্মার্ত সময়: প্রাতঃকাল (দিনের প্রথম এক-পঞ্চমাংশ), হরিবাসরের বাইরে।', smLate: 'মধ্যাহ্ন/অপরাহ্ন সময়, কারণ হরিবাসর দেরিতে শেষ হয়।',
      gcal: 'বৈষ্ণব (GCAL / ISKCON) সময়: সূর্যোদয় বা হরিবাসর শেষ হওয়া থেকে দ্বাদশী শেষ হওয়া বা দিনের এক-তৃতীয়াংশ পর্যন্ত, যেটি আগে।', gcalAfter: 'এই সময়ের পরে পারণ করুন (দ্বাদশীর সীমা দিনের পরের দিকে শেষ হয়)।',
      b1: (x, d) => d + ' একাদশী অরুণোদয়ের ' + x + ' মিনিটের মধ্যে শুরু হয়, তাই এই সিদ্ধান্ত সীমারেখার কাছাকাছি। অনুগ্রহ করে আপনার পঞ্জিকা দেখে নিশ্চিত করুন।',
      b2: d => d + ' তিথি পরিবর্তন সূর্যোদয়ের ' + nf(6) + ' মিনিটের মধ্যে। অনুগ্রহ করে আপনার পঞ্জিকা দেখে নিশ্চিত করুন।',
      srTxt_sr: 'পারণের দিনের সূর্যোদয় (সূর্যোদয়ের আগে পারণ হয় না)', srTxt_hv: 'তখন হরিবাসর (দ্বাদশীর প্রথম এক-চতুর্থাংশ) শেষ হয়, এবং তার মধ্যে পারণ নিষেধ', srTxt_nak: 'তখন মহাদ্বাদশীর নক্ষত্র শেষ হয়, এবং পারণ তা পার হওয়ার অপেক্ষা করে',
      erTxt_dv: 'তখন দ্বাদশী শেষ হয়, এবং পারণ দ্বাদশীর মধ্যেই সম্পূর্ণ করতে হয়', erTxt_third: 'তখন দিনের এক-তৃতীয়াংশ পার হয় (বৈষ্ণব সীমা)', erTxt_tr: 'তখন ত্রয়োদশী শেষ হয় (উপবাস দ্বাদশীতে ছিল, তাই পারণ ত্রয়োদশীতে)',
      erTxt_pratah: 'তখন প্রাতঃকাল (দিনের প্রথম এক-পঞ্চমাংশ) শেষ হয়', erTxt_madh: 'তখন মধ্যাহ্ন (দিনের প্রথম তিন-পঞ্চমাংশ) শেষ হয়', erTxt_ss: 'সূর্যাস্ত', erTxt_nak: 'তখন নক্ষত্র শেষ হয় (বিজয়া ও জয়ন্তীতে পারণ তার আগে করা হয়)',
      lblSr: 'পারণের দিনের সূর্যোদয়', lblHv: 'হরিবাসর শেষ', lblNak: n => n + ' নক্ষত্র শেষ', lblDv: 'দ্বাদশী শেষ', lblThird: 'দিনের এক-তৃতীয়াংশ শেষ', lblTr: 'ত্রয়োদশী শেষ',
      lblPr: 'প্রাতঃকাল শেষ (দিনের প্রথম এক-পঞ্চমাংশ)', lblMad: 'মধ্যাহ্ন শেষ (দিনের প্রথম তিন-পঞ্চমাংশ)', lblSs: 'সূর্যাস্ত',
      opens: (tm, why) => tm + ' থেকে শুরু: ' + why + '। ', earliest: 'সবচেয়ে আগের অনুমোদিত সময়', closes: (tm, why) => tm + '-এ শেষ: ' + why + '।', limitType: 'এই প্রকারের সীমা',
      capBehind: (l, tm) => 'স্বাভাবিক সীমা (' + l + ', ' + tm + ') এর আগেই পেরিয়ে গেছে, তাই কোনো শেষ সময় নেই। শুরু হওয়ার পর যেকোনো সময় পারণ করুন।', noLimit: 'দিনের পরের দিকে কোনো শেষ সীমা নেই।',
      efOpen: 'সময়সীমা এখান থেকে শুরু', efOver: 'আগেই শেষ, তাই দেরি নেই', efNA: 'এই প্রকারে প্রযোজ্য নয়', efClose: 'সময়সীমা এখানে শেষ', efBefore: 'সময়সীমা শুরুর আগেই শেষ', efLater: 'পরে, তাই সীমা নয়',
      fastMaha: 'উপবাস (মহাদ্বাদশী)', fastDv: 'উপবাস (দ্বাদশী)', fastEk: 'উপবাস', paranaLbl: 'পারণ', shukla: 'শুক্ল', krishna: 'কৃষ্ণ', bViddha: 'দশমী-বিদ্ধা: উপবাস দ্বাদশীতে', bTwo: 'দুই দিন একাদশী',
      tEk: 'একাদশী তিথি', tDv: 'দ্বাদশী তিথি', tHv: 'হরিবাসর শেষ', tFastSr: 'উপবাসের দিনের সূর্যোদয়', tAru: 'অরুণোদয়', tParSr: 'পারণের দিন সূর্যোদয় / সূর্যাস্ত', tThird: 'দিনের এক-তৃতীয়াংশ শেষ', tPrat: 'প্রাতঃকাল শেষ',
      hDay: 'দিন', hAru: 'অরুণোদয় (−৯৬ মিনিট)', hSr: 'সূর্যোদয়', hNak: 'নক্ষত্র', legend: '🌅 উপবাসের দিন · 🍚 পারণের দিন। দেখানো তিথি ওই মুহূর্তে চলমান তিথি।',
      relToday: 'আজ উপবাস', relTom: 'আগামীকাল', relIn: n => n + ' দিন পরে', relPT: 'পারণ আজ', relPY: 'পারণ গতকাল ছিল',
      hintV: 'বৈষ্ণব: ISKCON-এ ব্যবহৃত গৌরাব্দ পঞ্জিকা (হরিভক্তিবিলাস) নিয়ম: অরুণোদয় পরীক্ষা, মহাদ্বাদশী, হরিবাসর।',
      hintS: 'স্মার্ত (সরল): যেদিন সূর্যোদয়ে একাদশী থাকে সেদিন উপবাস, পারণ প্রাতঃকালে। ধর্মসিন্ধুর সূক্ষ্ম নিয়ম প্রয়োগ করা হয়নি।',
      foot: 'আপনার অবস্থানের জন্য লাহিড়ী-সিডেরিয়াল সূর্য-চন্দ্র অবস্থান থেকে গণনা; সময় এই ডিভাইসের টাইম-জোনে। পরম্পরা ও স্থানীয় পঞ্জিকায় একদিনের পার্থক্য হতে পারে, তাই অনুগ্রহ করে আপনার গুরু বা সম্প্রদায়ের পঞ্জিকা দেখে নিশ্চিত করুন।'
    }
  };
  const t = (k, ...a) => { const v = (I[LG] && I[LG][k] !== undefined) ? I[LG][k] : I.en[k]; return typeof v === 'function' ? v(...a) : v; };
  // Builds the "why this Parana window" text + constraint table.
  //   sc = constraints that set the START (latest one wins), ec = constraints that set the END (earliest one wins)
  function explainWindow(ws, we, rawWe, sc, ec, nullWhy) {
    const sB = sc.find(c => c.t === ws), eB = we === null ? null : ec.find(c => c.t === we);
    let s = t('opens', fTjd(ws, 'up'), sB ? t('srTxt_' + sB.k) : t('earliest'));
    if (we === null) {
      const cap = (rawWe !== null && rawWe !== undefined) ? ec.find(c => c.t === rawWe) : null;
      s += nullWhy ? nullWhy : cap ? t('capBehind', cap.l, fDT(cap.t, 'down')) : t('noLimit');
    } else s += t('closes', fTjd(we, 'down'), eB ? t('erTxt_' + eB.k) : t('limitType'));
    const rows = [];
    sc.forEach(c => rows.push([c.l, fDT(c.t, 'up'), c.t === ws ? t('efOpen') : (c.t <= ws ? t('efOver') : t('efNA'))]));
    ec.forEach(c => rows.push([c.l, fDT(c.t, 'down'), (we !== null && c.t === we) ? t('efClose') : (c.t <= ws ? t('efBefore') : t('efLater'))]));
    return { summary: s, rows };
  }

  function ekNames(ev) {
    const p = ev.shukla ? 0 : 1;
    if (ev.adhika) return { en: ADH.en[p], hi: ADH.hi[p], bn: ADH.bn[p] };
    return { en: EN[ev.month][p], hi: HI[ev.month][p], bn: BN[ev.month][p] };
  }

  // ── Fast day + parana ───────────────────────────────────────
  // Vaishnava mode follows the Gaurabda Calendar (GCAL) decision tables, which implement Hari Bhakti Vilasa:
  //   Arunodaya test (Dashami-viddha), Unmilani / Vyanjuli / Trisparsha / Pakshavardhini and the four
  //   nakshatra Mahadvadashis (Jaya, Vijaya, Jayanti, Papanashini), and the Hari-Vasara-aware parana window.
  // Smarta mode is a simplified rule: the day on which Ekadashi is present at sunrise.
  function buildDays(ev, lat, lng) {
    const base = jdToDate(ev.Es); base.setHours(12, 0, 0, 0);
    const days = [];
    for (let k = -3; k <= 7; k++) { const dt = new Date(base); dt.setDate(base.getDate() + k); days.push(dayInfo(dt, lat, lng)); }
    return days;
  }
  function nakTest(d, dn) {                       // Gaura Dvadashi at sunrise + nakshatra at this and the next sunrise
    const MD = [[21, 'Vijaya', false], [6, 'Jaya', true], [3, 'Jayanti', true], [7, 'Papanashini', true]];
    for (const m of MD) {
      if (d.nk === m[0] && dn.nk === m[0] && (!m[2] || d.Ts === d.T)) return { name: m[1], nak: NAKSHATRA[m[0]], ni: m[0] };
    }
    return null;
  }

  function analyseVaishnava(ev, days, lat, lng) {
    const D = days, N = D.length, ek = ev.shukla ? 10 : 25, dv = ek + 1, tr = ek + 2;
    const notes = [];
    let pv = null, pvData = null;
    const paksaVriddhi = () => {                  // next Purnima / Amavasya touches two sunrises
      if (pv === null) {
        const pidx = ev.shukla ? 14 : 29;
        const Ps = crossing(ev.De, (pidx * 12) % 360), Pe = crossing(Ps + 0.3, ((pidx + 1) * 12) % 360);
        const b = jdToDate(Ps); b.setHours(12, 0, 0, 0);
        let n = 0; const srs = [];
        for (let k = -1; k <= 3; k++) { const dt = new Date(b); dt.setDate(b.getDate() + k); const di = dayInfo(dt, lat, lng); if (di.sr >= Ps && di.sr < Pe) { n++; srs.push(di.srD); } }
        pv = n >= 2;
        pvData = { Ps, Pe, srs };
      }
      return pv;
    };
    // Phase 1: first Dvadashi day (GCAL tests 1.3.x)
    const md = new Array(N).fill(null);
    for (let i = 1; i < N - 1; i++) {
      if (D[i].T === dv && D[i - 1].T < dv) {
        let r = null;
        if (ev.shukla) { const nm = nakTest(D[i], D[i + 1]); if (nm) r = { kind: 'maha', name: nm.name, nak: nm.nak, ni: nm.ni }; }
        if (!r && D[i + 1].T === dv && D[i - 1].T === ek && D[i - 1].A === ek) r = { kind: 'vyanjuli' };
        if (!r && paksaVriddhi()) r = { kind: 'paksha' };
        if (!r && D[i - 1].A < ek) r = { kind: 'viddha' };
        md[i] = r;
      }
    }
    const isMD = r => r && (r.kind === 'maha' || r.kind === 'vyanjuli' || r.kind === 'paksha');
    // Phase 2: Ekadashi days (GCAL table 2)
    let fast = -1, kind = 'normal', mdinfo = null;
    const skipped = [];
    for (let i = 1; i < N - 1; i++) {
      if (D[i].T !== ek) continue;
      const y = i - 1, t = i + 1;
      let r = null;
      if (D[i].A < ek) { skipped.push({ i, why: 'viddha' }); continue; }
      if (D[y].A === ek && D[y].T === ek) r = { kind: D[t].T === tr ? 'unmilani-trisparsha' : 'unmilani' };
      else if (D[t].T === ek) { skipped.push({ i, why: 'unmilani' }); continue; }
      else if (isMD(md[t])) { skipped.push({ i, why: 'mahadvadashi' }); continue; }
      else r = { kind: D[t].T === tr ? 'trisparsha' : 'normal' };
      if (fast < 0) { fast = i; kind = r.kind; }
    }
    if (fast < 0) {
      for (let i = 1; i < N - 1; i++) { if (md[i]) { fast = i; kind = md[i].kind; mdinfo = md[i]; break; } }
    }
    if (fast < 0) { for (let i = 1; i < N - 1; i++) { if (D[i].T === ek) { fast = i; break; } } if (fast < 0) fast = 3; }
    if (isMD(md[fast]) && !mdinfo) { mdinfo = md[fast]; kind = md[fast].kind; }

    skipped.forEach(s => {
      const dd = D[s.i], d = fD(dd.date);
      if (s.why === 'viddha') {
        const ov = Math.max(1, Math.round((ev.Es - dd.arun) * 1440));
        notes.push(t('viddhaSkip', d, fTjd(dd.arun), tn(dd.A), fTjd(ev.Es), nf(ov), fT(dd.srD)));
      } else if (s.why === 'unmilani') {
        notes.push(t('unmilaniSkip', d, fT(dd.srD), fT(D[s.i + 1].srD), fDShort(ev.Es), fDShort(ev.Ee)));
      } else {
        const m = md[s.i + 1];
        notes.push(t('mahaSkip', d, fD(D[s.i + 1].date), kindFull(m.kind, m)));
      }
    });
    {
      const dF = D[fast], dN = D[fast + 1], dP = D[fast - 1];
      if (kind === 'unmilani' || kind === 'unmilani-trisparsha') notes.push(t('kUnmilani', fD(dP.date), fT(dP.srD), tn(dP.A), fD(dF.date), fT(dF.srD), fDShort(ev.Es), fDShort(ev.Ee)));
      if (kind === 'trisparsha' || kind === 'unmilani-trisparsha') notes.push(t('kTrisparsha', fT(dF.srD), sd(dF.date), tn(dF.T), fT(dN.srD), sd(dN.date), tn(dN.T), fDShort(ev.Ee), fDShort(ev.De)));
      if (kind === 'vyanjuli') notes.push(t('kVyanjuli', fD(dF.date), fT(dF.srD), fD(dN.date), fT(dN.srD), fDShort(ev.Ee), fDShort(ev.De), tn(dP.A), tn(dP.T)));
      if (kind === 'paksha' && pvData) notes.push(t('kPaksha', tn(ev.shukla ? 14 : 29), fDShort(pvData.Ps), fDShort(pvData.Pe), pvData.srs.map(x => t('srOn', fT(x), sd(x))).join(t('and')), fD(dF.date), fT(dF.srD)));
      if (kind === 'maha') {
        const ne = nakEnd(dF.sr), nk = nakName(mdinfo.ni);
        notes.push(t('kMaha', kindFull('maha', mdinfo), fD(dF.date), fT(dF.srD), nk, fT(dN.srD), fDShort(ne)) + (mdinfo.name === 'Vijaya' ? '' : t('kMahaSS', tn(dF.Ts))) + t('kMahaEnd'));
      }
      if (kind === 'viddha' && skipped.length === 0) {
        const dY = dP;  // the day whose sunrise/Arunodaya was still Dashami
        notes.push(t('kViddhaNoSkip', fDShort(ev.Es), fDShort(ev.Ee), fD(dY.date), fTjd(dY.arun), fT(dY.srD), tn(dY.A)));
      }
      if (kind === 'viddha') notes.push(t('kViddhaFast', fD(dF.date), fT(dF.srD), tn(dF.T)));
    }

    // Parana (GCAL 1.4.1)
    const F = fast, P = fast + 1, dp = D[P];
    const third = dp.sr + (dp.ss - dp.sr) / 3;
    const hvEnd = ev.Ee + (ev.De - ev.Ee) / 4;
    const TF = D[F].T, TP = dp.T;
    let ws, we = null, Ne = null, trE = null, nullWhy = '';
    const trEnd = () => crossing(ev.De + 0.3, ((tr + 1) * 12) % 360);
    if (kind === 'maha') {
      Ne = nakEnd(dp.sr); const De = ev.De, dvAtSR = TP === dv;
      const J1 = (mdinfo.name === 'Vijaya' || mdinfo.name === 'Jayanti');
      if (dvAtSR) {
        if (Ne < De && Ne < third) { ws = Ne; we = Math.min(De, third); }
        else if (Ne < De) { ws = Ne; we = De; }
        else { ws = dp.sr; we = Math.min(De, third); }
      } else if (J1) { ws = dp.sr; we = Math.min(Ne, third); }
      else if (Ne < third) { ws = Ne; we = third; }
      else { ws = Ne; we = null; nullWhy = t('nullNak', nakName(mdinfo.ni)); }
      notes.push(t(J1 ? 'mahaBefore' : 'mahaWait', kindFull('maha', mdinfo), nakName(mdinfo.ni)));
    } else if (TF === ek && TP === tr) { ws = dp.sr; we = third; }                                   // Trisprsa
    else if (TF === ek && D[F - 1].T === ek) { ws = dp.sr; we = Math.min(ev.De, third); }               // Unmilani
    else if (TF === ek) { ws = Math.max(dp.sr, hvEnd); we = Math.min(ev.De, third); }                  // Normal
    else if (TF === dv && TP === dv) { ws = dp.sr; we = Math.min(ev.De, third); }                      // Vyanjuli
    else if (TF === dv) { trE = trEnd(); ws = dp.sr; we = Math.min(trE, third); }                       // Viddha
    else { ws = Math.max(dp.sr, hvEnd); we = Math.min(ev.De, third); }
    const rawWe = we;
    if (we !== null && we <= ws) { we = null; }
    const win = { start: ws, end: we, kind: 'gcal', note: t('gcal') };
    if (we === null) win.note = t('gcalAfter');
    const sc = [{ t: dp.sr, l: t('lblSr'), k: 'sr' }, { t: hvEnd, l: t('lblHv'), k: 'hv' }];
    const ec = [{ t: ev.De, l: t('lblDv'), k: 'dv' }, { t: third, l: t('lblThird'), k: 'third' }];
    if (trE !== null) ec.push({ t: trE, l: t('lblTr'), k: 'tr' });
    if (Ne !== null) (ws === Ne ? sc : ec).push({ t: Ne, l: t('lblNak', nakName(mdinfo.ni)), k: 'nak' });
    return { fast, kind, mdinfo, notes, win, hvEnd, pratEnd: third, winWhy: explainWindow(ws, we, rawWe, sc, ec, nullWhy) };
  }

  function analyseSmarta(ev, days) {
    const D = days, notes = [];
    const idx = []; D.forEach((d, i) => { if (d.sr >= ev.Es && d.sr < ev.Ee) idx.push(i); });
    let fast, kind = 'normal';
    if (idx.length === 0) { let i1 = 0; D.forEach((d, i) => { if (d.sr <= ev.Es) i1 = i; }); fast = i1; notes.push(t('sm1')); }
    else { fast = idx[0]; if (idx.length > 1) { kind = 'two'; notes.push(t('sm2')); } }
    const P = fast + 1, dp = D[P];
    const hvEnd = ev.Ee + (ev.De - ev.Ee) / 4, dayLen = dp.ss - dp.sr, pratEnd = dp.sr + dayLen / 5, madhEnd = dp.sr + dayLen * 3 / 5;
    let ws, we, wk = 'pratah';
    if (ev.De <= dp.sr) { ws = dp.sr; we = pratEnd; notes.push(t('sm3')); }
    else {
      ws = Math.max(dp.sr, hvEnd); we = Math.min(ev.De, pratEnd);
      if (we <= ws) {
        wk = 'madhyahna'; we = Math.min(ev.De, madhEnd);
        notes.push(t('sm4'));
        if (we <= ws) { wk = 'late'; we = Math.min(ev.De, dp.ss); notes.push(t('sm5')); }
      }
    }
    const note = t(wk === 'pratah' ? 'smPratah' : 'smLate');
    const rawWe = we;
    if (we <= ws) we = null;
    const sc = [{ t: dp.sr, l: t('lblSr'), k: 'sr' }, { t: hvEnd, l: t('lblHv'), k: 'hv' }];
    const ec = [{ t: ev.De, l: t('lblDv'), k: 'dv' }, { t: pratEnd, l: t('lblPr'), k: 'pratah' }];
    if (wk !== 'pratah') ec.push({ t: madhEnd, l: t('lblMad'), k: 'madh' });
    if (wk === 'late') ec.push({ t: dp.ss, l: t('lblSs'), k: 'ss' });
    return { fast, kind, mdinfo: null, notes, win: { start: ws, end: we, kind: wk, note }, hvEnd, pratEnd, winWhy: explainWindow(ws, we, rawWe, sc, ec, '') };
  }

  function borderline(ev, days) {
    const out = [], m = j => Math.abs(j) * 1440;
    days.forEach(d => {
      if (d.T === (ev.shukla ? 10 : 25)) { const x = m(ev.Es - d.arun); if (x < 6) out.push(t('b1', nf(Math.max(1, Math.round(x))), fD(d.date))); }
    });
    days.forEach(d => { const a = m(ev.Ee - d.sr), b = m(ev.Es - d.sr); if (a < 6 || b < 6) out.push(t('b2', fD(d.date))); });
    return out.slice(0, 2);
  }

  function analyse(ev, lat, lng, trad) {
    const days = buildDays(ev, lat, lng);
    const a = trad === 'smarta' ? analyseSmarta(ev, days) : analyseVaishnava(ev, days, lat, lng);
    const fast = a.fast, P = fast + 1;
    const notes = a.notes.concat(borderline(ev, days));
    return {
      ev, days, fast, P, kind: a.kind, md: a.mdinfo, notes, pnotes: [], trad,
      fastDay: days[fast], paranaDay: days[P],
      win: a.win, winWhy: a.winWhy, hvEnd: a.hvEnd, dvStart: ev.Ee, dvEnd: ev.De, pratEnd: a.pratEnd,
      names: ekNames(ev)
    };
  }

  // ── Formatting ──────────────────────────────────────────────
  const up = s => s.replace(/\b(am|pm)\b/i, m => m.toUpperCase());
  const fT = (d) => up(d.toLocaleTimeString(LOC[LG], { hour: 'numeric', minute: '2-digit', hour12: true }));
  const fTjd = (jd, mode) => {
    let ms = (jd - 2440587.5) * 86400000;
    ms = mode === 'up' ? Math.ceil(ms / 60000) * 60000 : mode === 'down' ? Math.floor(ms / 60000) * 60000 : Math.round(ms / 60000) * 60000;
    return fT(new Date(ms));
  };
  function fD(d) { return d.toLocaleDateString(LOC[LG], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function fDShort(jd) { const d = jdToDate(jd); return sd(d) + ', ' + fT(d); }
  function dayDiff(a, b) { // whole local days from a to b
    const x = new Date(a.getFullYear(), a.getMonth(), a.getDate()), y = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((y - x) / 86400000);
  }

  // ── State / location ────────────────────────────────────────
  const KEY_TRAD = 'rjap_ek_tradition';
  const S = { trad: 'vaishnava', mode: 'up', year: new Date().getFullYear(), timer: null, lastKey: '' };
  try { const t = localStorage.getItem(KEY_TRAD); if (t === 'smarta' || t === 'vaishnava') S.trad = t; } catch (e) {}

  function coords() {
    if (window._appLat && window._appLng) return { lat: +window._appLat, lng: +window._appLng, gps: true };
    try {
      const la = parseFloat(localStorage.getItem('rjap_lastLat')), ln = parseFloat(localStorage.getItem('rjap_lastLng'));
      if (!isNaN(la) && !isNaN(ln)) return { lat: la, lng: ln, gps: true };
    } catch (e) {}
    return { lat: 23.8103, lng: 90.4125, gps: false };             // Dhaka (default when GPS is off)
  }
  function lang() { try { return (typeof secLang === 'function') ? secLang('bc') : 'bn'; } catch (e) { return 'bn'; } }

  // ── CSS ─────────────────────────────────────────────────────
  const CSS = `
#ekadashi-view{display:none;padding:0 14px 28px;font-family:'Inter',sans-serif;color:var(--tl,#ECEEFB)}
#ekadashi-view .ek-head{text-align:center;margin:2px 0 12px}
#ekadashi-view .ek-title{font-size:15px;font-weight:700;letter-spacing:.04em;color:#ffbe8a}
#ekadashi-view .ek-loc{font-size:11px;color:var(--td,#8089B8);margin-top:4px}
#ekadashi-view .ek-seg{display:flex;gap:6px;margin:8px 0}
#ekadashi-view .ek-seg button{flex:1;padding:8px 4px;border-radius:12px;border:1px solid rgba(184,196,245,.25);background:transparent;color:var(--td,#8089B8);font-size:11px;font-weight:600;letter-spacing:.04em;cursor:pointer;font-family:inherit}
#ekadashi-view .ek-seg button.on{background:rgba(255,170,110,.14);border-color:rgba(255,170,110,.5);color:#ffbe8a}
#ekadashi-view .ek-yr{display:flex;align-items:center;justify-content:center;gap:6px}
#ekadashi-view .ek-yr button{flex:0 0 auto;min-width:34px}
#ekadashi-view .ek-hint{font-size:10.5px;line-height:1.45;color:var(--td,#8089B8);margin:2px 2px 10px;text-align:center}
#ekadashi-view .ek-card{background:rgba(255,255,255,.04);border:1px solid rgba(184,196,245,.18);border-radius:16px;padding:12px 13px;margin-bottom:10px}
#ekadashi-view .ek-card.ek-next{border-color:rgba(255,170,110,.55);background:rgba(255,170,110,.07)}
#ekadashi-view .ek-card.ek-past{opacity:.55}
#ekadashi-view .ek-top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
#ekadashi-view .ek-name{font-size:15px;font-weight:700;color:var(--tl,#ECEEFB)}
#ekadashi-view .ek-sub{font-size:11px;color:var(--a2,#B8C4F5);margin-top:2px}
#ekadashi-view .ek-badges{display:flex;flex-direction:column;gap:4px;align-items:flex-end}
#ekadashi-view .ek-b{font-size:9.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:3px 8px;border-radius:10px;border:1px solid rgba(184,196,245,.3);color:var(--a2,#B8C4F5);white-space:nowrap}
#ekadashi-view .ek-b.s{border-color:rgba(245,209,122,.5);color:var(--gold,#F5D17A)}
#ekadashi-view .ek-b.m{border-color:rgba(255,170,110,.6);color:#ffbe8a}
#ekadashi-view .ek-b.w{border-color:rgba(248,113,113,.5);color:#fca5a5}
#ekadashi-view .ek-row{display:flex;gap:10px;align-items:flex-start;margin-top:10px;padding:9px 10px;border-radius:12px;background:rgba(0,0,0,.18)}
#ekadashi-view .ek-ic{font-size:20px;line-height:1.1}
#ekadashi-view .ek-lbl{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--td,#8089B8)}
#ekadashi-view .ek-val{font-size:14px;font-weight:700;margin-top:1px}
#ekadashi-view .ek-fast .ek-val{color:var(--gold,#F5D17A)}
#ekadashi-view .ek-paran .ek-val{color:#9be7b4}
#ekadashi-view .ek-rel{font-size:11px;color:#ffbe8a;margin-top:2px}
#ekadashi-view .ek-wnote{font-size:10.5px;color:var(--td,#8089B8);margin-top:3px;line-height:1.4}
#ekadashi-view details.ek-more{margin-top:9px}
#ekadashi-view details.ek-more summary{font-size:11px;color:var(--a2,#B8C4F5);cursor:pointer;padding:4px 0;list-style:none}
#ekadashi-view details.ek-more summary::-webkit-details-marker{display:none}
#ekadashi-view details.ek-more summary:before{content:'▸ ';}
#ekadashi-view details.ek-more[open] summary:before{content:'▾ ';}
#ekadashi-view .ek-tbl{width:100%;border-collapse:collapse;margin-top:4px}
#ekadashi-view .ek-tbl td{font-size:11.5px;padding:5px 0;border-top:1px solid rgba(184,196,245,.1);vertical-align:top}
#ekadashi-view .ek-tbl td:first-child{color:var(--td,#8089B8);padding-right:10px;width:42%}
#ekadashi-view .ek-note{font-size:11px;line-height:1.45;color:#ffd7b0;margin-top:7px;padding-left:9px;border-left:2px solid rgba(255,170,110,.5)}
#ekadashi-view .ek-why{background:rgba(255,170,110,.06);border-radius:12px;padding:2px 9px 8px}
#ekadashi-view .ek-why summary{color:#ffbe8a;font-weight:700}
#ekadashi-view .ek-defh{font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#ffbe8a;margin-top:9px}
#ekadashi-view .ek-def{font-size:12px;line-height:1.55;color:var(--tl,#ECEEFB);margin-top:4px;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.2)}
#ekadashi-view .ek-dtbl{width:100%;border-collapse:collapse;margin-top:8px}
#ekadashi-view .ek-dtbl th{font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--td,#8089B8);text-align:left;padding:3px 4px;font-weight:600}
#ekadashi-view .ek-dtbl td{font-size:11px;line-height:1.35;padding:5px 4px;border-top:1px solid rgba(184,196,245,.1);vertical-align:top}
#ekadashi-view .ek-dtbl tr.ek-hl td{background:rgba(245,209,122,.09)}
#ekadashi-view .ek-wtbl td:nth-child(2){white-space:nowrap;padding-right:8px;width:auto}
#ekadashi-view .ek-wtbl td:first-child{width:36%}
#ekadashi-view .ek-legend{font-size:10px;line-height:1.4;color:var(--td,#8089B8);margin-top:5px}
#ekadashi-view .ek-foot{font-size:10.5px;line-height:1.5;color:var(--td,#8089B8);text-align:center;margin-top:14px}
`;

  // ── Rendering ───────────────────────────────────────────────
  function paranaLabel(r) {
    const w = r.win;
    const AFTER = { en: x => 'After ' + x, hi: x => x + ' के बाद', bn: x => x + '-এর পরে' };
    return w.end === null ? (AFTER[LG] || AFTER.en)(fTjd(w.start, 'up')) : fTjd(w.start, 'up') + ' – ' + fTjd(w.end, 'down');
  }
  function relText(r, now) {
    const d = dayDiff(now, r.fastDay.date);
    const pd = dayDiff(now, r.paranaDay.date);
    if (d === 0) return t('relToday');
    if (d === 1) return t('relTom');
    if (d > 1) return t('relIn', nf(d));
    if (d === -1 && +now < +r.win.end * 0 + (r.win.end - 2440587.5) * 86400000) return pd === 0 ? t('relPT') : t('relPY');
    return '';
  }
  // The definition shown BEFORE the data-based explanation (what the Mahadvadashi / viddha type actually is)
  function defText(kind, md) {
    if (kind === 'viddha') return t('def_viddha');
    if (kind === 'maha') return t('def_maha', kindFull('maha', md), nakName(md.ni));
    if (kind === 'unmilani-trisparsha') return t('def_unmilani') + ' ' + t('def_trisparsha');
    return t('def_' + kind);
  }
  function cardHTML(r, now, L, isNext) {
    const ev = r.ev, nm = r.names;
    const past = dayDiff(now, r.paranaDay.date) < 0;
    const pk = t(ev.shukla ? 'shukla' : 'krishna');
    const sub = (L === 'hi' ? nm.hi : nm.bn) + ' · ' + pk + ' · ' + (ev.adhika ? 'Adhika ' : '') + MONTHS[ev.month];
    let badges = '<span class="ek-b ' + (ev.shukla ? 's' : '') + '">' + pk + '</span>';
    const KB = { maha: 1, vyanjuli: 1, paksha: 1, unmilani: 1, trisparsha: 1, 'unmilani-trisparsha': 1, viddha: 1, two: 1 };
    const kbText = r.kind === 'viddha' ? t('bViddha') : r.kind === 'two' ? t('bTwo') : kindFull(r.kind, r.md);
    if (KB[r.kind]) badges += '<span class="ek-b ' + (r.kind === 'viddha' ? 'w' : 'm') + '">' + kbText + '</span>';
    const rel = relText(r, now);
    const wn = r.win.note;
    const tbl = [
      [t('tEk'), fDShort(r.ev.Es) + ' → ' + fDShort(r.ev.Ee)],
      [t('tDv'), fDShort(r.ev.Ee) + ' → ' + fDShort(r.ev.De)],
      [t('tHv'), fDShort(r.hvEnd)],
      [t('tFastSr'), fT(r.fastDay.srD) + ' (' + t('tAru') + ' ' + fT(new Date(+r.fastDay.srD - 96 * 60000)) + ')'],
      [t('tParSr'), fT(r.paranaDay.srD) + ' / ' + fT(r.paranaDay.ssD)],
      [r.trad === 'smarta' ? t('tPrat') : t('tThird'), fTjd(r.pratEnd, 'down')]
    ].map(x => '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td></tr>').join('');
    const notes = r.notes.map(n => '<div class="ek-note">' + n + '</div>').join('');
    const isMDk = ['maha', 'vyanjuli', 'paksha', 'unmilani', 'trisparsha', 'unmilani-trisparsha'].indexOf(r.kind) >= 0, isVid = r.kind === 'viddha';
    const special = isMDk || isVid;
    // Day-by-day evidence: tithi at Arunodaya and at sunrise for each day around the fast
    let drows = '';
    for (let i = Math.max(0, r.fast - 2); i <= r.P; i++) {
      const d = r.days[i];
      const mark = i === r.fast ? ' 🌅' : i === r.P ? ' 🍚' : '';
      drows += '<tr' + (i === r.fast ? ' class="ek-hl"' : '') + '><td>' + sdw(d.date) + mark + '</td><td>' + fTjd(d.arun) + '<br>' + tn(d.A) + '</td><td>' + fT(d.srD) + '<br>' + tn(d.T) + (r.kind === 'maha' ? ' · ' + nakName(d.nk) : '') + '</td></tr>';
    }
    const dtbl = '<table class="ek-dtbl"><tr><th>' + t('hDay') + '</th><th>' + t('hAru') + '</th><th>' + t('hSr') + (r.kind === 'maha' ? ' · ' + t('hNak') : '') + '</th></tr>' + drows + '</table><div class="ek-legend">' + t('legend') + '</div>';
    // Definition first ("what is this?"), then the actual data for this date
    const defBlock = special
      ? '<div class="ek-defh">' + t('defTitle', kbText) + '</div><div class="ek-def">' + defText(r.kind, r.md) + '</div><div class="ek-defh">' + t('dataTitle') + '</div>'
      : '';
    const whyBlock = special
      ? '<details class="ek-more ek-why" open><summary>' + t(isVid ? 'whyViddha' : 'whyMaha') + '</summary>' + defBlock + notes + dtbl + '</details>'
      : '';
    const ww = r.winWhy || { summary: wn, rows: [] };
    const wtbl = ww.rows.map(x => '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td><td>' + x[2] + '</td></tr>').join('');
    const winBlock = '<details class="ek-more"><summary>' + t('whyWin') + '</summary><table class="ek-tbl ek-wtbl">' + wtbl + '</table><div class="ek-legend">' + wn + '</div></details>';
    return '<div class="ek-card' + (isNext ? ' ek-next' : '') + (past ? ' ek-past' : '') + '">' +
      '<div class="ek-top"><div><div class="ek-name">' + (ev.adhika ? 'Adhika ' : '') + nm.en + ' Ekadashi</div><div class="ek-sub">' + sub + '</div></div><div class="ek-badges">' + badges + '</div></div>' +
      '<div class="ek-row ek-fast"><span class="ek-ic">🌅</span><div><div class="ek-lbl">' + t(isMDk ? 'fastMaha' : isVid ? 'fastDv' : 'fastEk') + '</div><div class="ek-val">' + fD(r.fastDay.date) + '</div>' + (rel ? '<div class="ek-rel">' + rel + '</div>' : '') + '</div></div>' +
      '<div class="ek-row ek-paran"><span class="ek-ic">🍚</span><div><div class="ek-lbl">' + t('paranaLbl') + ' · ' + fD(r.paranaDay.date) + '</div><div class="ek-val">' + paranaLabel(r) + '</div><div class="ek-wnote">' + ww.summary + '</div></div></div>' +
      whyBlock + winBlock +
      '<details class="ek-more"><summary>' + t('timing') + '</summary><table class="ek-tbl">' + tbl + '</table>' + (special ? '' : notes + dtbl) + '</details>' +
      '</div>';
  }

  function build() {
    const c = coords(), now = new Date(), L = lang();
    LG = (L === 'hi' || L === 'bn') ? L : 'bn';      // explanations follow the app's Bangla / Hindi selection
    let from, to;
    if (S.mode === 'up') { from = dateToJD(now) - 3; to = dateToJD(now) + 372; }
    else { from = dateToJD(new Date(S.year - 1, 11, 20)); to = dateToJD(new Date(S.year + 1, 0, 8)); }
    let list = genEvents(from, to).map(ev => analyse(ev, c.lat, c.lng, S.trad));
    if (S.mode === 'up') list = list.filter(r => dayDiff(now, r.paranaDay.date) >= 0).slice(0, 26);
    else list = list.filter(r => r.fastDay.date.getFullYear() === S.year);
    let nextIdx = -1;
    if (S.mode === 'up') nextIdx = 0;
    const cards = list.map((r, i) => cardHTML(r, now, L, i === nextIdx)).join('') || '<div class="ek-hint">No Ekadashi found for this range.</div>';
    const locTxt = c.lat.toFixed(3) + '°N ' + c.lng.toFixed(3) + '°E' + (c.gps ? '' : ' (default Dhaka — enable GPS in Settings for your local sunrise)');
    const el = document.getElementById('ekadashi-view');
    if (!el) return;
    el.innerHTML =
      '<div class="ek-head"><div class="ek-title">🪷 Ekadashi Vrat Calendar</div><div class="ek-loc">📍 ' + locTxt + '</div></div>' +
      '<div class="ek-seg" id="ek-trad"><button data-t="vaishnava" class="' + (S.trad === 'vaishnava' ? 'on' : '') + '">Vaishnava</button><button data-t="smarta" class="' + (S.trad === 'smarta' ? 'on' : '') + '">Smarta</button></div>' +
      '<div class="ek-seg ek-yr" id="ek-range"><button data-m="up" class="' + (S.mode === 'up' ? 'on' : '') + '">Upcoming</button>' +
      '<button data-m="prev">◀</button><button data-m="yr" class="' + (S.mode === 'yr' ? 'on' : '') + '" style="flex:1.2">' + (S.mode === 'yr' ? S.year : new Date().getFullYear()) + '</button><button data-m="next">▶</button></div>' +
      '<div class="ek-hint">' + t(S.trad === 'vaishnava' ? 'hintV' : 'hintS') + '</div>' +
      cards +
      '<div class="ek-foot">' + t('foot') + '</div>';
    S.lastKey = key();
    const tr = el.querySelector('#ek-trad');
    tr.addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (!b) return; S.trad = b.dataset.t; try { localStorage.setItem(KEY_TRAD, S.trad); } catch (x) {} build(); });
    el.querySelector('#ek-range').addEventListener('click', e => {
      const b = e.target.closest('button[data-m]'); if (!b) return; const m = b.dataset.m;
      if (m === 'up') S.mode = 'up';
      else if (m === 'yr') { S.mode = 'yr'; }
      else { if (S.mode !== 'yr') { S.mode = 'yr'; S.year = new Date().getFullYear(); } S.year += (m === 'next' ? 1 : -1); }
      build();
    });
  }
  function key() { const c = coords(), n = new Date(); return [n.getFullYear(), n.getMonth(), n.getDate(), c.lat.toFixed(3), c.lng.toFixed(3), S.trad, S.mode, S.year, lang()].join('|'); }

  // ── Mount / lifecycle ───────────────────────────────────────
  function ensureView() {
    let el = document.getElementById('ekadashi-view');
    if (el) return el;
    const mount = document.getElementById('ekadashi-mount');
    if (!mount) return null;
    if (!document.getElementById('ek-style')) { const st = document.createElement('style'); st.id = 'ek-style'; st.textContent = CSS; document.head.appendChild(st); }
    el = document.createElement('div'); el.id = 'ekadashi-view'; mount.appendChild(el);
    return el;
  }
  window.ekActivate = function () {
    const el = ensureView(); if (!el) return;
    el.style.display = 'block';
    try { window.vpEnsureGps && window.vpEnsureGps(); } catch (e) {}
    try { build(); } catch (e) { console.error('[ekadashi]', e); el.innerHTML = '<div style="padding:24px;text-align:center;color:#f87171">Ekadashi engine error. Please pull down to refresh.</div>'; }
    if (!S.timer) S.timer = setInterval(function () { try { if (key() !== S.lastKey) build(); } catch (e) {} }, 30000);
  };
  window.ekDeactivate = function () {
    const el = document.getElementById('ekadashi-view'); if (el) el.style.display = 'none';
    if (S.timer) { clearInterval(S.timer); S.timer = null; }
  };
  window.ekRefresh = function () { try { build(); } catch (e) {} };

  // test hook (Node / console): window._ekEngine.run(lat,lng,fromDate,toDate,'vaishnava')
  window._ekEngine = {
    run: function (lat, lng, from, to, trad, lang) {
      LG = lang || 'en';
      return genEvents(dateToJD(from), dateToJD(to)).map(ev => analyse(ev, lat, lng, trad || 'vaishnava'));
    }
  };
})();
