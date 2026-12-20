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
  const EN = [['Kamada', 'Varuthini'], ['Mohini', 'Apara'], ['Nirjala', 'Yogini'], ['Devshayani (Shayana)', 'Kamika'], ['Putrada (Shravana)', 'Aja (Annada)'], ['Parsva (Parivartini)', 'Indira'],
    ['Papankusha', 'Rama'], ['Prabodhini (Devutthani, Utthana)', 'Utpanna'], ['Mokshada', 'Saphala'], ['Pausha Putrada (Vaikuntha)', 'Shattila'], ['Jaya (Bhaimi)', 'Vijaya'], ['Amalaki', 'Papmochani']];
  const HI = [['कामदा', 'वरूथिनी'], ['मोहिनी', 'अपरा'], ['निर्जला', 'योगिनी'], ['देवशयनी (शयन)', 'कामिका'], ['पुत्रदा', 'अजा (अन्नदा)'], ['परिवर्तिनी', 'इंदिरा'],
    ['पापांकुशा', 'रमा'], ['प्रबोधिनी (उत्थान)', 'उत्पन्ना'], ['मोक्षदा', 'सफला'], ['पौष पुत्रदा', 'षट्तिला'], ['जया', 'विजया'], ['आमलकी', 'पापमोचनी']];
  const BN = [['কামদা', 'বরূথিনী'], ['মোহিনী', 'অপরা'], ['নির্জলা', 'যোগিনী'], ['দেবশয়নী (শয়ন)', 'কামিকা'], ['পুত্রদা', 'অজা (অন্নদা)'], ['পরিবর্তিনী', 'ইন্দিরা'],
    ['পাপাঙ্কুশা', 'রমা'], ['প্রবোধিনী (উত্থান)', 'উৎপন্না'], ['মোক্ষদা', 'সফলা'], ['পৌষ পুত্রদা', 'ষটতিলা'], ['জয়া', 'বিজয়া'], ['আমলকী', 'পাপমোচনী']];
  const ADH = { en: ['Padmini', 'Parama'], hi: ['पद्मिनी', 'परमा'], bn: ['পদ্মিনী', 'পরমা'] };
  const NAKSHATRA = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];

  // ── Language: every explanation follows the app's Bangla / Hindi selector (English = fallback / tests) ──
  let LG = 'en';
  const LOC = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-BD' };
  const nf = n => Number(n).toLocaleString(LOC[LG]);
  const sd = d => d.toLocaleDateString(LOC[LG], { day: 'numeric', month: 'short' });
  const vn = d => d.toLocaleDateString(LOC[LG], { weekday: 'long' });   // vaar name (explanations use this instead of dates)
  let curLocKey = '';
  // The vaar an instant belongs to = the vaar whose sunrise is the latest one at or before it (sunrise -> next sunrise)
  function vaarOfJD(jd) {
    let best = null;
    dayCache.forEach((o, k) => { if (k.endsWith(curLocKey) && o.sr <= jd + 1e-9 && jd - o.sr < 1.6 && (!best || o.sr > best.sr)) best = o; });
    return best ? best.date : jdToDate(jd);
  }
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
  const NEXTDAWN = { en: 'next dawn', hi: 'अगली भोर', bn: 'পরদিন ভোর' };
  function vaarTag(jd, ms) {   // "Tuesday" or, for 5:13 AM of the next calendar day, "Tuesday (next dawn)"
    const v = vaarOfJD(jd), c = new Date(ms === undefined ? (jd - 2440587.5) * 86400000 : ms);
    return vn(v) + (c.toDateString() !== v.toDateString() ? ' (' + (NEXTDAWN[LG] || NEXTDAWN.en) + ')' : '');
  }
  function fDT(jd, mode) { return vaarTag(jd) + ', ' + fTjd(jd, mode); }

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
  // ── Plain-language explanations: fast-date steps, 5-day table, Parana rules (en / hi / bn) ──
  Object.assign(I.en, {
    selTitle: 'How this fasting date was chosen (simple explanation)',
    ruleHeadV: 'The rules (Vaishnava)',
    ruleV1: 'Rule 1: keep the fast on the day when Ekadashi tithi is running at sunrise.',
    ruleV2: 'Rule 2: that Ekadashi must be "clean". We check Arunodaya, which is 96 minutes before sunrise (the moment Brahma Muhurta begins). If Dashami is still running at Arunodaya, the Ekadashi is mixed with Dashami (called Dashami-viddha) and is not kept. The fast then moves to Dvadashi.',
    ruleV3: 'Rule 3: if Ekadashi is still running at the next sunrise too, keep the second day. If the next day is a Mahadvadashi, keep that Mahadvadashi instead of Ekadashi.',
    ruleHeadS: 'The rule (Smarta, simplified)',
    ruleS1: 'Keep the fast on the day when Ekadashi tithi is running at sunrise. If it covers two sunrises, take the first day. The Arunodaya test is not used in this mode.',
    chkHead: 'Checking your date, step by step',
    chk1: 'Step 1. On which sunrise is Ekadashi running?',
    chk1yes: l => 'Ekadashi is running at sunrise on: ' + l + '.',
    chk1none: 'On no sunrise. Ekadashi begins after one sunrise and ends before the next one.',
    chk2: 'Step 2. Is that Ekadashi clean at Arunodaya?',
    chk2row: (d, aru, ti, ok) => d + ': at Arunodaya (' + aru + ') the tithi was ' + ti + (ok ? '. Clean ✔' : '. Mixed with Dashami ✘ (Dashami-viddha), so this day is not kept.'),
    chk2na: 'Not needed, because no sunrise has Ekadashi.',
    chk3: 'Step 3. Is there any special situation?',
    chk3none: 'No. Only one sunrise has Ekadashi, it is clean, and Dvadashi follows. This is an ordinary pure (Suddha) Ekadashi.',
    chk3sm: 'Smarta mode keeps it simple: no further tests.',
    verdict: (v, why, d) => 'Result: keep the fast on ' + v + '. ' + why + ' This ' + v + ' falls on ' + d + ', so that is the date of the fast.',
    why_normal: 'This is the sunrise on which a clean Ekadashi is running.',
    why_smarta: 'Ekadashi is running at this sunrise (or it falls within this day).',
    why_two: 'Ekadashi touches two sunrises, and the Smarta rule takes the first day.',
    why_trisparsha: 'Ekadashi is clean at this sunrise and Dvadashi ends before the next sunrise (Trisparsha), so this day is kept.',
    why_unmilani: 'Ekadashi touches two sunrises, so the second day is kept.',
    'why_unmilani-trisparsha': 'Ekadashi touches two sunrises and all three tithis meet on that day, so the second day is kept.',
    why_viddha: 'The Ekadashi day was mixed with Dashami, so the fast is kept on the Dvadashi day.',
    why_md: 'A Mahadvadashi takes the place of the Ekadashi fast.',
    daysHead: 'The five days: Dashami to Chaturdashi',
    daysSub: 'Each day runs from one sunrise to the next. A tithi can begin or end at any hour, so the time of every change is shown.',
    bmLbl: 'Brahma Muhurta', srLbl2: 'Sunrise', ssLbl2: 'Sunset', nsrLbl: 'Next sunrise', tAruN: 'Arunodaya (next dawn)', aruChk: (v, pv, tm, ti) => v + ' vaar Arunodaya (end of ' + pv + ' vaar, ' + tm + '): ' + ti, vaarDate: (v, d) => v + ' vaar (sunrise to next sunrise) = ' + d, tAruLbl: 'Tithi at Arunodaya', tSrLbl: 'Tithi at sunrise', nkLbl: 'Nakshatra at sunrise',
    tagFast: 'FAST DAY', tagParana: 'PARANA DAY', ribHead: 'Timeline, coloured by tithi', ribFast: 'Fast', ribPar: 'Parana window', ribHv: 'Hari Vasara', ribSun: 'Sunrise', detail: 'Details', triIntro: (a, ta, b, tb) => a + ' (tithi ' + ta + ') to ' + b + ' (tithi ' + tb + '), one sunrise-to-sunrise day holds:', triEnds: x => 'ends ' + x, triFull: (x, y) => 'complete, ' + x + ' to ' + y, triBegins: x => 'begins ' + x, triEnd: 'All three tithis touch one day.', triShort: 'One sunrise-to-sunrise day holds all three tithis.',
    chg: (a, b, tm) => tm + ': ' + a + ' ends, ' + b + ' begins',
    noChg: 'No tithi change during this day.',
    tlHead: 'Tithi timeline (begin and end)', tlTithi: 'Tithi', tlBegin: 'Begins', tlEnd: 'Ends',
    nextTithi: (n, tm) => 'After that, ' + n + ' begins ' + tm + '.',
    bmNote: 'Brahma Muhurta is 96 to 48 minutes before sunrise. Arunodaya starts at the same moment as Brahma Muhurta, 96 minutes before sunrise.',
    prHead: 'Parana rules explained (simple)',
    prBasicH: 'Basic rules of Parana (breaking the fast)',
    prB1: 'Break the fast on the next day, and never before sunrise.',
    prB2: 'Break it while Dvadashi is running, because the fast is completed in Dvadashi. (If Dvadashi has already ended before that sunrise, as in Trisparsha, break it after sunrise.)',
    prB3V: 'Vaishnava (ISKCON / GCAL): finish within the first one-third of the daytime, or before Dvadashi ends, whichever comes first.',
    prB3S: 'Smarta: finish in Pratahkal (the first one-fifth of the daytime) and before Dvadashi ends. Madhyahna (midday) is used only if it cannot be avoided.',
    prB4: 'Never break the fast during Hari Vasara (explained below).',
    hvH: 'What is Hari Vasara?',
    hvT: 'Dvadashi is divided into four equal parts. The first part is called Hari Vasara, the "day of Hari (Vishnu)". Breaking the fast during it is not allowed. Wait until it ends, then break the fast. If Dvadashi lasts 24 hours, Hari Vasara is its first 6 hours.',
    prAppH: 'Which rules applied to your date',
    prSr: tm => 'Sunrise rule: sunrise on the Parana day is ' + tm + '. Parana can never be earlier than this.',
    prHvWait: (a, b) => 'Hari Vasara APPLIED: Dvadashi began ' + a + ', so Hari Vasara lasts until ' + b + ', which is after sunrise. You have to wait until ' + b + '.',
    prHvOver: (a, b) => 'Hari Vasara did not delay you: it ran from ' + a + ' to ' + b + ', which is before sunrise. It was already over.',
    prHvSkip: (a, b) => 'Hari Vasara (' + a + ' to ' + b + ') is not used for this type of day. The window opens at sunrise.',
    prOpenOther: tm => 'The window opens at ' + tm + ' because of a special rule (see the table below).',
    prDvSet: tm => 'Dvadashi rule: Dvadashi ends ' + tm + '. Parana must be finished before that. This is what closes your window.',
    prDvLater: tm => 'Dvadashi rule: Dvadashi ends ' + tm + '. That is later than the other limit, so it does not close your window.',
    prDvOver: tm => 'Dvadashi rule: Dvadashi had already ended (' + tm + ') before this sunrise, so it does not limit you. (This happens in Trisparsha, and in the Dvadashi fast after a Dashami-viddha Ekadashi.)',
    prLimV: (tm, set) => 'One-third of daylight rule (Vaishnava): the first third of the day ends ' + tm + '.' + (set ? ' This is what closes your window.' : ' That is later than the other limit, so it does not close your window.'),
    prLimS: (tm, set) => 'Pratahkal rule (Smarta): the first fifth of the day ends ' + tm + '.' + (set ? ' This is what closes your window.' : ' That is later than the other limit, so it does not close your window.'),
    prTr: (tm, set) => 'Trayodashi rule: the fast was kept on Dvadashi, so Parana must be finished before Trayodashi ends (' + tm + ').' + (set ? ' This is what closes your window.' : ' That is later than the other limit.'),
    prOtherEnd: tm => 'The window closes at ' + tm + ' because of a special rule (see the table below).',
    prOpenEnd: 'This window has no closing time. After it opens you may break the fast at any time.',
    prFinal: w => 'Result: your Parana window is ' + w + '.'
  });
  Object.assign(I.hi, {
    selTitle: 'उपवास की तिथि कैसे तय हुई (सरल व्याख्या)',
    ruleHeadV: 'नियम (वैष्णव)',
    ruleV1: 'नियम 1: जिस दिन सूर्योदय के समय एकादशी तिथि चल रही हो, उसी दिन उपवास रखें।',
    ruleV2: 'नियम 2: वह एकादशी "शुद्ध" होनी चाहिए। इसके लिए अरुणोदय देखा जाता है, जो सूर्योदय से 96 मिनट पहले होता है (वही समय जब ब्रह्म मुहूर्त शुरू होता है)। यदि अरुणोदय के समय दशमी चल रही हो, तो एकादशी दशमी से मिली हुई (दशमी-विद्ध) मानी जाती है और उस दिन व्रत नहीं रखा जाता। तब उपवास द्वादशी को होता है।',
    ruleV3: 'नियम 3: यदि एकादशी अगले सूर्योदय पर भी चल रही हो, तो दूसरा दिन लें। यदि अगले दिन महाद्वादशी हो, तो एकादशी की जगह वही महाद्वादशी रखें।',
    ruleHeadS: 'नियम (स्मार्त, सरल)',
    ruleS1: 'जिस दिन सूर्योदय के समय एकादशी तिथि हो, उसी दिन उपवास रखें। यदि वह दो सूर्योदय पर हो, तो पहला दिन लें। इस विधि में अरुणोदय की जाँच नहीं की जाती।',
    chkHead: 'आपकी तिथि की जाँच, चरण दर चरण',
    chk1: 'चरण 1. किस सूर्योदय पर एकादशी चल रही है?',
    chk1yes: l => 'इन दिनों के सूर्योदय पर एकादशी चल रही है: ' + l + '।',
    chk1none: 'किसी भी सूर्योदय पर नहीं। एकादशी एक सूर्योदय के बाद शुरू होकर अगले सूर्योदय से पहले समाप्त हो जाती है।',
    chk2: 'चरण 2. क्या वह एकादशी अरुणोदय पर शुद्ध है?',
    chk2row: (d, aru, ti, ok) => d + ': अरुणोदय (' + aru + ') पर तिथि ' + ti + ' थी' + (ok ? '। शुद्ध ✔' : '। दशमी से मिली हुई ✘ (दशमी-विद्ध), इसलिए यह दिन नहीं लिया जाता।'),
    chk2na: 'ज़रूरत नहीं, क्योंकि किसी सूर्योदय पर एकादशी नहीं है।',
    chk3: 'चरण 3. क्या कोई विशेष स्थिति है?',
    chk3none: 'नहीं। केवल एक सूर्योदय पर एकादशी है, वह शुद्ध है और उसके बाद द्वादशी आती है। यह सामान्य शुद्ध एकादशी है।',
    chk3sm: 'स्मार्त विधि में आगे कोई जाँच नहीं।',
    verdict: (v, why, d) => 'परिणाम: उपवास ' + v + ' को रखें। ' + why + ' यह ' + v + ' ' + d + ' को पड़ रहा है, इसलिए उपवास इसी तारीख को है।',
    why_normal: 'यही वह सूर्योदय है जिस पर शुद्ध एकादशी चल रही है।',
    why_smarta: 'इस सूर्योदय पर एकादशी चल रही है (या वह इसी दिन के भीतर पड़ती है)।',
    why_two: 'एकादशी दो सूर्योदय को छूती है, और स्मार्त नियम में पहला दिन लिया जाता है।',
    why_trisparsha: 'इस सूर्योदय पर एकादशी शुद्ध है और द्वादशी अगले सूर्योदय से पहले समाप्त हो जाती है (त्रिस्पृशा), इसलिए यही दिन लिया जाता है।',
    why_unmilani: 'एकादशी दो सूर्योदय को छूती है, इसलिए दूसरा दिन लिया जाता है।',
    'why_unmilani-trisparsha': 'एकादशी दो सूर्योदय को छूती है और उसी दिन तीनों तिथियाँ मिलती हैं, इसलिए दूसरा दिन लिया जाता है।',
    why_viddha: 'एकादशी वाला दिन दशमी से मिला हुआ था, इसलिए उपवास द्वादशी के दिन होता है।',
    why_md: 'महाद्वादशी एकादशी के उपवास की जगह लेती है।',
    daysHead: 'पाँच दिन: दशमी से चतुर्दशी तक',
    daysSub: 'हर दिन एक सूर्योदय से अगले सूर्योदय तक माना जाता है। तिथि किसी भी घंटे बदल सकती है, इसलिए हर बदलाव का समय दिया गया है।',
    bmLbl: 'ब्रह्म मुहूर्त', srLbl2: 'सूर्योदय', ssLbl2: 'सूर्यास्त', nsrLbl: 'अगला सूर्योदय', tAruN: 'अरुणोदय (अगली भोर)', aruChk: (v, pv, tm, ti) => v + ' वार का अरुणोदय (' + pv + ' वार के अंत में, ' + tm + '): ' + ti, vaarDate: (v, d) => v + ' वार (सूर्योदय से अगले सूर्योदय तक) = ' + d, tAruLbl: 'अरुणोदय पर तिथि', tSrLbl: 'सूर्योदय पर तिथि', nkLbl: 'सूर्योदय पर नक्षत्र',
    tagFast: 'उपवास का दिन', tagParana: 'पारण का दिन', ribHead: 'समय-रेखा, तिथि के रंग में', ribFast: 'उपवास', ribPar: 'पारण का समय', ribHv: 'हरिवासर', ribSun: 'सूर्योदय', detail: 'विवरण', triIntro: (a, ta, b, tb) => a + ' (तिथि ' + ta + ') से ' + b + ' (तिथि ' + tb + ') तक, सूर्योदय-से-सूर्योदय दिन में:', triEnds: x => 'समाप्त ' + x, triFull: (x, y) => 'पूर्ण, ' + x + ' से ' + y, triBegins: x => 'आरंभ ' + x, triEnd: 'तीनों तिथियाँ एक ही दिन को स्पर्श करती हैं।', triShort: 'एक सूर्योदय से अगले सूर्योदय तक, एक ही दिन में तीन तिथियाँ।',
    chg: (a, b, tm) => tm + ': ' + a + ' समाप्त, ' + b + ' आरंभ',
    noChg: 'इस दिन तिथि नहीं बदलती।',
    tlHead: 'तिथि समय-सारणी (आरंभ और समाप्ति)', tlTithi: 'तिथि', tlBegin: 'आरंभ', tlEnd: 'समाप्त',
    nextTithi: (n, tm) => 'इसके बाद ' + n + ' ' + tm + ' से शुरू होती है।',
    bmNote: 'ब्रह्म मुहूर्त सूर्योदय से 96 से 48 मिनट पहले तक होता है। अरुणोदय भी ब्रह्म मुहूर्त के आरंभ के साथ ही, यानी सूर्योदय से 96 मिनट पहले, शुरू होता है।',
    prHead: 'पारण के नियम सरल भाषा में',
    prBasicH: 'पारण (व्रत खोलने) के मूल नियम',
    prB1: 'व्रत अगले दिन खोलें, सूर्योदय से पहले कभी नहीं।',
    prB2: 'व्रत द्वादशी तिथि के भीतर खोलें, क्योंकि उपवास द्वादशी में पूरा होता है। (यदि उस सूर्योदय से पहले ही द्वादशी समाप्त हो चुकी हो, जैसे त्रिस्पृशा में, तो सूर्योदय के बाद खोलें।)',
    prB3V: 'वैष्णव (इस्कॉन / GCAL): दिन के पहले एक-तिहाई भाग में, या द्वादशी समाप्त होने से पहले, जो भी पहले हो, पारण पूरा करें।',
    prB3S: 'स्मार्त: प्रातःकाल (दिन का पहला पाँचवाँ भाग) में और द्वादशी समाप्त होने से पहले पारण करें। मध्याह्न में केवल तभी, जब टाला न जा सके।',
    prB4: 'हरि वासर में कभी व्रत न खोलें (नीचे समझाया गया है)।',
    hvH: 'हरि वासर क्या है?',
    hvT: 'द्वादशी तिथि को चार बराबर भागों में बाँटा जाता है। पहला भाग हरि वासर ("हरि अर्थात विष्णु का दिन") कहलाता है। इसमें व्रत खोलना मना है। उसके समाप्त होने तक प्रतीक्षा करें, फिर व्रत खोलें। यदि द्वादशी 24 घंटे की हो, तो हरि वासर उसके पहले 6 घंटे का होता है।',
    prAppH: 'आपकी तिथि पर कौन से नियम लगे',
    prSr: tm => 'सूर्योदय का नियम: पारण के दिन सूर्योदय ' + tm + ' है। इससे पहले पारण नहीं हो सकता।',
    prHvWait: (a, b) => 'हरि वासर लागू हुआ: द्वादशी ' + a + ' को शुरू हुई, इसलिए हरि वासर ' + b + ' तक चलता है, जो सूर्योदय के बाद है। आपको ' + b + ' तक रुकना होगा।',
    prHvOver: (a, b) => 'हरि वासर ने देरी नहीं कराई: वह ' + a + ' से ' + b + ' तक था, जो सूर्योदय से पहले है। वह पहले ही समाप्त हो चुका था।',
    prHvSkip: (a, b) => 'हरि वासर (' + a + ' से ' + b + ') इस प्रकार के दिन पर लागू नहीं होता। समय सूर्योदय से शुरू होता है।',
    prOpenOther: tm => 'समय ' + tm + ' से शुरू होता है, एक विशेष नियम के कारण (नीचे सारणी देखें)।',
    prDvSet: tm => 'द्वादशी का नियम: द्वादशी ' + tm + ' को समाप्त होती है। पारण इससे पहले पूरा करना है। यही आपका समय बंद करता है।',
    prDvLater: tm => 'द्वादशी का नियम: द्वादशी ' + tm + ' को समाप्त होती है। यह दूसरी सीमा से बाद की है, इसलिए यह आपका समय बंद नहीं करती।',
    prDvOver: tm => 'द्वादशी का नियम: द्वादशी इस सूर्योदय से पहले ही (' + tm + ') समाप्त हो चुकी है, इसलिए वह आपको सीमित नहीं करती। (त्रिस्पृशा में, और दशमी-विद्ध एकादशी के बाद द्वादशी के उपवास में, ऐसा होता है।)',
    prLimV: (tm, set) => 'एक-तिहाई दिन का नियम (वैष्णव): दिन का पहला तिहाई भाग ' + tm + ' को समाप्त होता है।' + (set ? ' यही आपका समय बंद करता है।' : ' यह दूसरी सीमा से बाद का है, इसलिए यह समय बंद नहीं करता।'),
    prLimS: (tm, set) => 'प्रातःकाल का नियम (स्मार्त): दिन का पहला पाँचवाँ भाग ' + tm + ' को समाप्त होता है।' + (set ? ' यही आपका समय बंद करता है।' : ' यह दूसरी सीमा से बाद का है, इसलिए यह समय बंद नहीं करता।'),
    prTr: (tm, set) => 'त्रयोदशी का नियम: उपवास द्वादशी के दिन हुआ था, इसलिए पारण त्रयोदशी समाप्त होने (' + tm + ') से पहले पूरा करें।' + (set ? ' यही आपका समय बंद करता है।' : ' यह दूसरी सीमा से बाद का है।'),
    prOtherEnd: tm => 'समय ' + tm + ' पर बंद होता है, एक विशेष नियम के कारण (नीचे सारणी देखें)।',
    prOpenEnd: 'इस समय की कोई अंतिम सीमा नहीं है। खुलने के बाद आप किसी भी समय व्रत खोल सकते हैं।',
    prFinal: w => 'परिणाम: आपका पारण समय ' + w + ' है।'
  });
  Object.assign(I.bn, {
    selTitle: 'এই উপবাসের তারিখ কীভাবে ঠিক হলো (সহজ ব্যাখ্যা)',
    ruleHeadV: 'নিয়মগুলি (বৈষ্ণব)',
    ruleV1: 'নিয়ম ১: যেদিন সূর্যোদয়ের সময় একাদশী তিথি চলছে, সেদিনই উপবাস করতে হয়।',
    ruleV2: 'নিয়ম ২: সেই একাদশী "শুদ্ধ" হওয়া চাই। এর জন্য অরুণোদয় দেখা হয়, যা সূর্যোদয়ের ৯৬ মিনিট আগে (ব্রহ্মমুহূর্ত যখন শুরু হয়, ঠিক তখন)। অরুণোদয়ে যদি তখনও দশমী চলে, তবে একাদশী দশমীর সঙ্গে মিশে গেছে (দশমী-বিদ্ধা) এবং সেদিন উপবাস হয় না। তখন উপবাস হয় দ্বাদশীতে।',
    ruleV3: 'নিয়ম ৩: একাদশী যদি পরের সূর্যোদয়েও চলতে থাকে, তবে দ্বিতীয় দিনটি নিতে হয়। পরের দিন যদি মহাদ্বাদশী হয়, তবে একাদশীর বদলে সেই মহাদ্বাদশীই পালন করতে হয়।',
    ruleHeadS: 'নিয়ম (স্মার্ত, সরল)',
    ruleS1: 'যেদিন সূর্যোদয়ের সময় একাদশী তিথি আছে, সেদিন উপবাস। দুই সূর্যোদয়ে থাকলে প্রথম দিনটি নিন। এই পদ্ধতিতে অরুণোদয়ের পরীক্ষা করা হয় না।',
    chkHead: 'আপনার তারিখ ধাপে ধাপে যাচাই',
    chk1: 'ধাপ ১. কোন সূর্যোদয়ে একাদশী চলছে?',
    chk1yes: l => 'এই দিনগুলির সূর্যোদয়ে একাদশী চলছে: ' + l + '।',
    chk1none: 'কোনো সূর্যোদয়েই নয়। একাদশী এক সূর্যোদয়ের পরে শুরু হয়ে পরের সূর্যোদয়ের আগেই শেষ হয়ে যায়।',
    chk2: 'ধাপ ২. অরুণোদয়ে সেই একাদশী কি শুদ্ধ?',
    chk2row: (d, aru, ti, ok) => d + ': অরুণোদয়ে (' + aru + ') তিথি ছিল ' + ti + (ok ? '। শুদ্ধ ✔' : '। দশমীর সঙ্গে মিশ্র ✘ (দশমী-বিদ্ধা), তাই এই দিন নেওয়া হয় না।'),
    chk2na: 'দরকার নেই, কারণ কোনো সূর্যোদয়ে একাদশী নেই।',
    chk3: 'ধাপ ৩. কোনো বিশেষ পরিস্থিতি আছে কি?',
    chk3none: 'না। মাত্র এক সূর্যোদয়ে একাদশী আছে, তা শুদ্ধ, এবং এরপর দ্বাদশী আসে। এটি সাধারণ শুদ্ধা একাদশী।',
    chk3sm: 'স্মার্ত পদ্ধতিতে আর কোনো পরীক্ষা নেই।',
    verdict: (v, why, d) => 'ফলাফল: ' + v + ' উপবাস করুন। ' + why + ' এই ' + v + ' পড়েছে ' + d + ' তারিখে, তাই ওই তারিখেই উপবাস।',
    why_normal: 'এই সূর্যোদয়েই শুদ্ধ একাদশী চলছে।',
    why_smarta: 'এই সূর্যোদয়ে একাদশী চলছে (অথবা একাদশী এই দিনের মধ্যেই পড়েছে)।',
    why_two: 'একাদশী দুই সূর্যোদয় স্পর্শ করেছে, স্মার্ত নিয়মে প্রথম দিনটি নেওয়া হয়।',
    why_trisparsha: 'এই সূর্যোদয়ে একাদশী শুদ্ধ এবং দ্বাদশী পরের সূর্যোদয়ের আগেই শেষ হয়ে যায় (ত্রিস্পর্শা), তাই এই দিনই নেওয়া হয়।',
    why_unmilani: 'একাদশী দুই সূর্যোদয় স্পর্শ করেছে, তাই দ্বিতীয় দিনটি নেওয়া হয়।',
    'why_unmilani-trisparsha': 'একাদশী দুই সূর্যোদয় স্পর্শ করেছে এবং সেদিন তিন তিথিই মিলেছে, তাই দ্বিতীয় দিনটি নেওয়া হয়।',
    why_viddha: 'একাদশীর দিনটি দশমীর সঙ্গে মিশ্র ছিল, তাই উপবাস হয় দ্বাদশীর দিনে।',
    why_md: 'মহাদ্বাদশী একাদশীর উপবাসের জায়গা নেয়।',
    daysHead: 'পাঁচ দিন: দশমী থেকে চতুর্দশী',
    daysSub: 'প্রতিটি দিন ধরা হয় এক সূর্যোদয় থেকে পরের সূর্যোদয় পর্যন্ত। তিথি যেকোনো ঘণ্টায় বদলাতে পারে, তাই প্রতিটি বদলের সময় দেওয়া হয়েছে।',
    bmLbl: 'ব্রহ্মমুহূর্ত', srLbl2: 'সূর্যোদয়', ssLbl2: 'সূর্যাস্ত', nsrLbl: 'পরবর্তী সূর্যোদয়', tAruN: 'অরুণোদয় (পরদিন ভোর)', aruChk: (v, pv, tm, ti) => v + ' বারের অরুণোদয় (' + pv + ' বারের শেষে, ' + tm + '): ' + ti, vaarDate: (v, d) => v + ' বার (সূর্যোদয় থেকে পরের সূর্যোদয়) = ' + d, tAruLbl: 'অরুণোদয়ে তিথি', tSrLbl: 'সূর্যোদয়ে তিথি', nkLbl: 'সূর্যোদয়ে নক্ষত্র',
    tagFast: 'উপবাসের দিন', tagParana: 'পারণের দিন', ribHead: 'সময়রেখা, তিথির রঙে', ribFast: 'উপবাস', ribPar: 'পারণের সময়', ribHv: 'হরিবাসর', ribSun: 'সূর্যোদয়', detail: 'বিস্তারিত', triIntro: (a, ta, b, tb) => a + ' (তিথি ' + ta + ') থেকে ' + b + ' (তিথি ' + tb + ') পর্যন্ত সূর্যোদয়-থেকে-সূর্যোদয় দিনে:', triEnds: x => 'শেষ ' + x, triFull: (x, y) => 'সম্পূর্ণ, ' + x + ' থেকে ' + y, triBegins: x => 'শুরু ' + x, triEnd: 'তিনটি তিথি একটি দিনকে স্পর্শ করছে।', triShort: 'এক সূর্যোদয় থেকে পরের সূর্যোদয় পর্যন্ত, একই দিনে তিনটি তিথি।',
    chg: (a, b, tm) => tm + ': ' + a + ' শেষ, ' + b + ' শুরু',
    noChg: 'এই দিনে তিথি বদলায়নি।',
    tlHead: 'তিথির সময়সূচি (শুরু ও শেষ)', tlTithi: 'তিথি', tlBegin: 'শুরু', tlEnd: 'শেষ',
    nextTithi: (n, tm) => 'এরপর ' + n + ' শুরু হয় ' + tm + '।',
    bmNote: 'ব্রহ্মমুহূর্ত সূর্যোদয়ের ৯৬ থেকে ৪৮ মিনিট আগে। অরুণোদয়ও ব্রহ্মমুহূর্তের শুরুতেই, অর্থাৎ সূর্যোদয়ের ৯৬ মিনিট আগে, শুরু হয়।',
    prHead: 'পারণের নিয়ম সহজ ভাষায়',
    prBasicH: 'পারণের (উপবাস ভাঙার) মূল নিয়ম',
    prB1: 'পরের দিন উপবাস ভাঙুন, সূর্যোদয়ের আগে কখনোই নয়।',
    prB2: 'দ্বাদশী তিথি চলাকালীন উপবাস ভাঙুন, কারণ উপবাস দ্বাদশীতেই সম্পূর্ণ হয়। (সেই সূর্যোদয়ের আগেই দ্বাদশী শেষ হয়ে গেলে, যেমন ত্রিস্পর্শায়, সূর্যোদয়ের পরে ভাঙুন।)',
    prB3V: 'বৈষ্ণব (ইসকন / GCAL): দিনের প্রথম এক-তৃতীয়াংশের মধ্যে, অথবা দ্বাদশী শেষ হওয়ার আগে, যেটি আগে আসে, তার মধ্যে পারণ শেষ করুন।',
    prB3S: 'স্মার্ত: প্রাতঃকালে (দিনের প্রথম এক-পঞ্চমাংশ) এবং দ্বাদশী শেষ হওয়ার আগে পারণ করুন। মধ্যাহ্নে কেবল তখনই, যখন এড়ানো যায় না।',
    prB4: 'হরিবাসরে কখনোই উপবাস ভাঙবেন না (নিচে ব্যাখ্যা আছে)।',
    hvH: 'হরিবাসর কী?',
    hvT: 'দ্বাদশী তিথিকে চারটি সমান ভাগে ভাগ করা হয়। প্রথম ভাগটির নাম হরিবাসর ("হরি অর্থাৎ বিষ্ণুর দিন")। এর মধ্যে উপবাস ভাঙা নিষেধ। এটি শেষ হওয়া পর্যন্ত অপেক্ষা করুন, তারপর উপবাস ভাঙুন। দ্বাদশী ২৪ ঘণ্টার হলে হরিবাসর তার প্রথম ৬ ঘণ্টা।',
    prAppH: 'আপনার তারিখে কোন নিয়ম খাটল',
    prSr: tm => 'সূর্যোদয়ের নিয়ম: পারণের দিনে সূর্যোদয় ' + tm + '। এর আগে পারণ করা যায় না।',
    prHvWait: (a, b) => 'হরিবাসর খাটল: দ্বাদশী শুরু হয়েছে ' + a + ', তাই হরিবাসর চলবে ' + b + ' পর্যন্ত, যা সূর্যোদয়ের পরে। আপনাকে ' + b + ' পর্যন্ত অপেক্ষা করতে হবে।',
    prHvOver: (a, b) => 'হরিবাসর আপনাকে দেরি করায়নি: এটি ছিল ' + a + ' থেকে ' + b + ', যা সূর্যোদয়ের আগে। তাই আগেই শেষ হয়ে গিয়েছিল।',
    prHvSkip: (a, b) => 'হরিবাসর (' + a + ' থেকে ' + b + ') এই ধরনের দিনে প্রযোজ্য নয়। সময় শুরু হয় সূর্যোদয় থেকে।',
    prOpenOther: tm => 'সময় শুরু হচ্ছে ' + tm + ' থেকে, একটি বিশেষ নিয়মের কারণে (নিচের সারণি দেখুন)।',
    prDvSet: tm => 'দ্বাদশীর নিয়ম: দ্বাদশী শেষ হচ্ছে ' + tm + '। এর আগেই পারণ শেষ করতে হবে। এটাই আপনার সময় বন্ধ করছে।',
    prDvLater: tm => 'দ্বাদশীর নিয়ম: দ্বাদশী শেষ হচ্ছে ' + tm + '। এটি অন্য সীমার চেয়ে পরে, তাই এটি আপনার সময় বন্ধ করছে না।',
    prDvOver: tm => 'দ্বাদশীর নিয়ম: এই সূর্যোদয়ের আগেই দ্বাদশী (' + tm + ') শেষ হয়ে গেছে, তাই এটি আপনাকে সীমাবদ্ধ করে না। (ত্রিস্পর্শায়, এবং দশমী-বিদ্ধা একাদশীর পরে দ্বাদশীর উপবাসে, এমন হয়।)',
    prLimV: (tm, set) => 'দিনের এক-তৃতীয়াংশের নিয়ম (বৈষ্ণব): দিনের প্রথম তৃতীয়াংশ শেষ হচ্ছে ' + tm + '।' + (set ? ' এটাই আপনার সময় বন্ধ করছে।' : ' এটি অন্য সীমার চেয়ে পরে, তাই সময় বন্ধ করছে না।'),
    prLimS: (tm, set) => 'প্রাতঃকালের নিয়ম (স্মার্ত): দিনের প্রথম পঞ্চমাংশ শেষ হচ্ছে ' + tm + '।' + (set ? ' এটাই আপনার সময় বন্ধ করছে।' : ' এটি অন্য সীমার চেয়ে পরে, তাই সময় বন্ধ করছে না।'),
    prTr: (tm, set) => 'ত্রয়োদশীর নিয়ম: উপবাস হয়েছে দ্বাদশীর দিনে, তাই ত্রয়োদশী শেষ হওয়ার (' + tm + ') আগে পারণ শেষ করুন।' + (set ? ' এটাই আপনার সময় বন্ধ করছে।' : ' এটি অন্য সীমার চেয়ে পরে।'),
    prOtherEnd: tm => 'সময় বন্ধ হচ্ছে ' + tm + '-এ, একটি বিশেষ নিয়মের কারণে (নিচের সারণি দেখুন)।',
    prOpenEnd: 'এই সময়ের কোনো শেষ সীমা নেই। সময় শুরু হওয়ার পর যেকোনো সময় উপবাস ভাঙতে পারেন।',
    prFinal: w => 'ফলাফল: আপনার পারণের সময় ' + w + '।'
  });

  // New labels (all languages)
  Object.assign(I.en, {
    whyHere: 'Why this happened on this date',
    chk3special: 'Yes, there is a special situation this time. It is explained in plain words right below the timing table.'
  });
  Object.assign(I.hi, {
    whyHere: 'इस तारीख़ पर ऐसा क्यों हुआ',
    chk3special: 'हाँ, इस बार एक विशेष स्थिति है। उसे समय-सारणी के ठीक नीचे सरल भाषा में समझाया गया है।'
  });
  Object.assign(I.en, { nkLine: 'Nakshatra', nkLegend: 'Nakshatra line: the Moon\'s nakshatra from this sunrise to the next, with the time it changes. The ringed box and thicker line mark the Mahadvadashi nakshatra.' });
  Object.assign(I.hi, { nkLine: 'नक्षत्र', nkLegend: 'नक्षत्र रेखा: इस सूर्योदय से अगले सूर्योदय तक चंद्रमा किस नक्षत्र में रहा और कब बदला। घेरे वाला बॉक्स और मोटी रेखा महाद्वादशी का नक्षत्र है।' });
  Object.assign(I.bn, { nkLine: 'নক্ষত্র', nkLegend: 'নক্ষত্র-রেখা: এক সূর্যোদয় থেকে পরের সূর্যোদয় পর্যন্ত চাঁদ কোন নক্ষত্রে ছিল এবং কখন বদলাল। ঘেরযুক্ত বক্স ও মোটা রেখাটি মহাদ্বাদশীর নক্ষত্র।' });
  // ── Bangla, rewritten in natural spoken Bangla (not word-by-word translation) ──
  Object.assign(I.bn, {
    defTitle: n => n + ' মানে কী?', whyHere: 'এই তারিখে কেন এমন হলো?',
    dataTitle: 'এবার আপনার তারিখে কী হয়েছে',
    def_viddha: 'একাদশীর ঠিক আগের তিথি দশমী। ভোরে সূর্য ওঠার ৯৬ মিনিট আগে (এই সময়টির নাম অরুণোদয়) যদি তখনও দশমী চলতে থাকে, তাহলে সেই একাদশীতে দশমীর ছোঁয়া লেগে যায়। একেই বলে দশমী-বিদ্ধা। হরিভক্তিবিলাসের নির্দেশ, এমন একাদশীতে উপবাস করা হয় না। তার বদলে পরের দিন, দ্বাদশীতে উপবাস করতে হয়।',
    def_unmilani: 'কখনো একাদশী এত দীর্ঘ হয় যে পরপর দুই দিনের সূর্যোদয়েই তাকে পাওয়া যায়। এই অবস্থার নাম উন্মীলনী মহাদ্বাদশী। তখন বৈষ্ণবেরা দ্বিতীয় দিনে উপবাস করেন।',
    def_vyanjuli: 'আগের দিনের একাদশী নির্মল ছিল, কিন্তু দ্বাদশী তিথিটি এতই দীর্ঘ যে পরপর দুই সূর্যোদয়ে থেকে যাচ্ছে। এই অবস্থাকে বলে ব্যঞ্জুলী মহাদ্বাদশী। এখানে একাদশীর দিনে নয়, প্রথম দ্বাদশীর দিনেই উপবাস করতে হয়।',
    def_trisparsha: 'এক সূর্যোদয় থেকে পরের সূর্যোদয় পর্যন্ত যে একটি দিন, তার মধ্যেই একাদশী, দ্বাদশী আর ত্রয়োদশী, তিনটি তিথিরই স্পর্শ পড়লে তাকে বলে ত্রিস্পর্শা মহাদ্বাদশী। উপবাস সেই দিনেই করা হয়।',
    def_paksha: 'দ্বাদশীর পরে আসে পূর্ণিমা (কৃষ্ণপক্ষে অমাবস্যা)। সেই তিথি যদি পরপর দুই সূর্যোদয় ছুঁয়ে ফেলে, তাহলে পক্ষটি যেন একদিন বেড়ে যায়। তাই নাম পক্ষবর্ধিনী মহাদ্বাদশী। এতে একাদশীর বদলে দ্বাদশীতে উপবাস করতে হয়।',
    def_maha: (name, nak) => 'শুক্লা দ্বাদশীর সঙ্গে বিশেষ একটি নক্ষত্রের মিলন ঘটলে দ্বাদশী মহাদ্বাদশীর মর্যাদা পায়। নক্ষত্র অনুযায়ী নাম হয়: শ্রবণা হলে বিজয়া, পুনর্বসু হলে জয়া, রোহিণী হলে জয়ন্তী, পুষ্যা হলে পাপনাশিনী। এবার হয়েছে ' + name + ' (নক্ষত্র ' + nak + ')। এখানেও একাদশীর বদলে এই দ্বাদশীতেই উপবাস।',
    viddhaSkip: (d, arun, tA, es, ov, sr) => d + ' তারিখের একাদশীতে এবার উপবাস হচ্ছে না। সেদিন অরুণোদয়ের সময় (' + arun + ') তিথি ছিল ' + tA + ', একাদশী তখনও শুরুই হয়নি। একাদশী শুরু হলো ' + es + '-এ, অর্থাৎ অরুণোদয়ের ' + ov + ' মিনিট পরে। সূর্যোদয়ে (' + sr + ') একাদশী পাওয়া গেলেও ভোরের ওই মুহূর্তে দশমী থাকায় একাদশীতে দশমীর ছোঁয়া লেগেছে, একে দশমী-বিদ্ধা ধরা হয়। হরিভক্তিবিলাসের বিধান, অরুণোদয়ের আগে থেকেই একাদশী থাকা চাই। তাই উপবাস হবে দ্বাদশীতে।',
    unmilaniSkip: (d, s1, s2, es, ee) => d + ' তারিখটি এবার বাদ পড়েছে। এই দিনের সূর্যোদয়ে (' + s1 + ') একাদশী আছে, আবার পরের সূর্যোদয়েও (' + s2 + ') আছে, কারণ একাদশী চলছে ' + es + ' থেকে ' + ee + ' পর্যন্ত, এক দিনের চেয়েও বেশি। এমন হলে বৈষ্ণবেরা দ্বিতীয় দিনে উপবাস করেন।',
    mahaSkip: (d, dn, nm) => d + ' তারিখে উপবাস নয়। পরের দিন ' + dn + ' ' + nm + ' এসে যাচ্ছে (কারণ নিচে লেখা আছে), আর মহাদ্বাদশী এলে সে-ই একাদশীর জায়গা নেয়।',
    kUnmilani: (d1, s1, tA, d2, s2, es, ee) => d1 + '-এর সূর্যোদয়ে (' + s1 + ') একাদশী ছিল, তখন অরুণোদয়ে তিথি ছিল ' + tA + '। পরের দিন ' + d2 + '-এর সূর্যোদয়েও (' + s2 + ') একাদশী রয়ে গেল। মোট ' + es + ' থেকে ' + ee + ' পর্যন্ত একাদশী। তাই উপবাস দ্বিতীয় দিনে।',
    kTrisparsha: (sF, dF, tF, sN, dN, tN, ee, de) => dF + ' ' + sF + ' (তখন ' + tF + ') থেকে ' + dN + ' ' + sN + ' (তখন ' + tN + ') পর্যন্ত এই একটি দিনের মধ্যেই একাদশী শেষ হচ্ছে (' + ee + '), পুরো দ্বাদশী কেটে যাচ্ছে (' + ee + ' থেকে ' + de + '), আর ত্রয়োদশীও শুরু হয়ে যাচ্ছে। এক দিনে তিন তিথির স্পর্শ, তাই এটি ত্রিস্পর্শা।',
    kVyanjuli: (d1, s1, d2, s2, ee, de, tA, tT) => 'দ্বাদশী ' + d1 + '-এর সূর্যোদয়ে (' + s1 + ') ছিল, ' + d2 + '-এর সূর্যোদয়েও (' + s2 + ') রয়ে গেছে। দ্বাদশী চলছে ' + ee + ' থেকে ' + de + ' পর্যন্ত। আগের দিন অরুণোদয়ে (' + tA + ') এবং সূর্যোদয়ে (' + tT + ') একাদশীই চলছিল, অর্থাৎ সেই একাদশী নির্মল ছিল। তবুও দ্বাদশী দুই সূর্যোদয় ছুঁয়ে যাওয়ায় উপবাস হচ্ছে প্রথম দ্বাদশীর দিনে।',
    kPaksha: (tithi, ps, pe, srs, dF, sF) => 'এর পরের ' + tithi + ' তিথি চলছে ' + ps + ' থেকে ' + pe + ' পর্যন্ত, আর তা দুটি সূর্যোদয়কে (' + srs + ') ছুঁয়ে যাচ্ছে। ফলে পক্ষ একদিন বেড়ে গেল। তাই একাদশীর বদলে দ্বাদশীতে (' + dF + ', সূর্যোদয় ' + sF + ') উপবাস।',
    kMaha: (name, d, s1, nak, s2, ne) => 'শুক্লা দ্বাদশী ' + d + '-এর সূর্যোদয়ে (' + s1 + ') আছে, তখন চাঁদ ' + nak + ' নক্ষত্রে। পরের সূর্যোদয়েও (' + s2 + ') চাঁদ ওই ' + nak + '-তেই থাকছে। ' + nak + ' শেষ হচ্ছে ' + ne + '-এ, তাই এটি ' + name + '।',
    kMahaSS: tTs => ' সূর্যাস্তের সময়ও দ্বাদশী (' + tTs + ') চলছে।', kMahaEnd: ' তাই এই দ্বাদশীর উপবাসই একাদশীর উপবাসের জায়গা নেয়।',
    kViddhaNoSkip: (es, ee, d, arun, sr, tA) => 'এবার একাদশী চলছে মাত্র ' + es + ' থেকে ' + ee + ' পর্যন্ত, মাঝখানে কোনো সূর্যোদয়ই পড়ছে না। ' + d + ' অরুণোদয়ে (' + arun + ') এবং সূর্যোদয়ে (' + sr + ') তিথি ছিল ' + tA + '। অরুণোদয়ের পরে শুরু হওয়া একাদশী দশমী-বিদ্ধা, হরিভক্তিবিলাস অনুসারে তা পালন করা যায় না। তাই উপবাস দ্বাদশীতে।',
    kViddhaFast: (d, sr, tT) => 'একাদশী দশমী-বিদ্ধা হওয়ায় (ওপরে দেখুন) উপবাস হচ্ছে দ্বাদশীর দিনে, ' + d + ' (সূর্যোদয় ' + sr + ', তখনকার তিথি ' + tT + ')।',
    mahaBefore: (n, nak) => n + '-এ ' + nak + ' শেষ হওয়ার আগেই পারণ সেরে নিতে হয়।',
    mahaWait: (n, nak) => n + '-এ ' + nak + ' শেষ হওয়ার পরে পারণ করতে হয় (যদি তা নির্ধারিত সময়ের ভেতরে পড়ে)।',
    nullNak: nak => nak + ' দিনের এক-তৃতীয়াংশ পেরিয়ে শেষ হয়, তাই সেই সীমা এখানে খাটে না। ' + nak + ' শেষ হওয়ার পর যেকোনো সময় পারণ করতে পারেন।',
    gcal: 'বৈষ্ণব (GCAL / ISKCON) নিয়মে, সূর্যোদয় বা হরিবাসর শেষ হওয়ার পর থেকে, দ্বাদশী শেষ হওয়া অথবা দিনের এক-তৃতীয়াংশ, এই দুইয়ের যেটি আগে, তার মধ্যে পারণ করুন।',
    gcalAfter: 'এই সময়ের পর থেকে পারণ করতে পারেন (দ্বাদশী দিনের অনেক পরে শেষ হচ্ছে বলে আগেই বন্ধ হওয়ার চাপ নেই)।',
    srTxt_sr: 'সূর্যোদয়ের আগে পারণ করা যায় না', srTxt_hv: 'তখন হরিবাসর শেষ হয়; হরিবাসরের মধ্যে পারণ নিষেধ', srTxt_nak: 'তখন মহাদ্বাদশীর নক্ষত্র শেষ হয়, তার জন্যই অপেক্ষা',
    erTxt_dv: 'তখন দ্বাদশী শেষ হয়; দ্বাদশীর মধ্যেই পারণ সেরে ফেলতে হয়', erTxt_third: 'তখন দিনের প্রথম এক-তৃতীয়াংশ পূর্ণ হয় (বৈষ্ণব নিয়মের সীমা)', erTxt_tr: 'তখন ত্রয়োদশী শেষ হয় (উপবাস দ্বাদশীতে হয়েছিল বলে পারণ ত্রয়োদশীর মধ্যে করতে হয়)',
    efOpen: 'এখান থেকে পারণ শুরু', efOver: 'আগেই শেষ, অপেক্ষা করতে হবে না', efNA: 'এই ধরনে খাটে না', efClose: 'এর মধ্যেই পারণ শেষ করুন', efBefore: 'পারণ শুরুর আগেই শেষ', efLater: 'এটি পরে, তাই এখানে বাধা নয়',
    opens: (tm, why) => tm + ' থেকে পারণ শুরু: ' + why + '। ', closes: (tm, why) => tm + '-এ শেষ: ' + why + '।',
    selTitle: 'কেন এই দিনেই উপবাস? (সহজ ব্যাখ্যা)',
    ruleV1: 'নিয়ম ১: যেদিন সূর্যোদয়ের সময় একাদশী তিথি চলছে, সেদিনই উপবাস।',
    ruleV2: 'নিয়ম ২: সেই একাদশী নির্মল হওয়া চাই। তাই সূর্যোদয়ের ৯৬ মিনিট আগের মুহূর্তটি (অরুণোদয়, যখন ব্রহ্মমুহূর্ত শুরু হয়) দেখে নেওয়া হয়। তখনও দশমী চললে একাদশীতে দশমীর ছোঁয়া লেগে যায়, একে বলে দশমী-বিদ্ধা। সেদিন উপবাস করা হয় না; উপবাস হয় দ্বাদশীতে।',
    ruleV3: 'নিয়ম ৩: একাদশী যদি পরের সূর্যোদয়েও থাকে, তাহলে দ্বিতীয় দিনটি ধরা হয়। আর পরের দিন মহাদ্বাদশী হলে একাদশীর জায়গায় সেই মহাদ্বাদশীই পালন করা হয়।',
    ruleS1: 'যেদিন সূর্যোদয়ে একাদশী তিথি আছে, সেদিন উপবাস। দুই সূর্যোদয়ে থাকলে প্রথম দিনটি ধরুন। এই পদ্ধতিতে অরুণোদয়ের পরীক্ষা করা হয় না।',
    chk1: 'ধাপ ১. কোন কোন সূর্যোদয়ে একাদশী আছে?',
    chk1yes: l => 'এই দিনগুলির সূর্যোদয়ে একাদশী আছে: ' + l + '।',
    chk1none: 'কোনো সূর্যোদয়েই নেই। একাদশী এক সূর্যোদয়ের পরে শুরু হয়ে পরের সূর্যোদয়ের আগেই শেষ হয়ে যাচ্ছে।',
    chk2: 'ধাপ ২. অরুণোদয়ে কি একাদশী নির্মল ছিল?',
    chk2row: (d, aru, ti, ok) => d + ': অরুণোদয়ে (' + aru + ') তিথি ছিল ' + ti + (ok ? '। নির্মল ✔' : '। দশমীর ছোঁয়া আছে ✘ (দশমী-বিদ্ধা), তাই এই দিনটি ধরা হয় না।'),
    chk2na: 'এর দরকার নেই, কারণ কোনো সূর্যোদয়ে একাদশী নেই।',
    chk3: 'ধাপ ৩. এবার কি কোনো বিশেষ অবস্থা আছে?',
    chk3none: 'না। মাত্র একটি সূর্যোদয়ে একাদশী আছে, তা নির্মল, আর তার পরেই দ্বাদশী। এটি সাধারণ শুদ্ধা একাদশী।',
    chk3special: 'হ্যাঁ, এবার একটি বিশেষ অবস্থা আছে। সেটি তিথির সময়-সারণির ঠিক নিচেই সহজ ভাষায় লেখা আছে।',
    chk3sm: 'স্মার্ত পদ্ধতিতে আর কোনো পরীক্ষা নেই।',
    verdict: (v, why, d) => 'ফলাফল: ' + v + ' উপবাস করুন। ' + why + ' এই ' + v + ' পড়েছে ' + d + ' তারিখে, তাই ওই তারিখেই উপবাস।',
    why_normal: 'এই সূর্যোদয়েই নির্মল একাদশী চলছে।',
    why_smarta: 'এই সূর্যোদয়ে একাদশী চলছে (অথবা একাদশী এই দিনের মধ্যেই পড়েছে)।',
    why_two: 'একাদশী দুই সূর্যোদয় ছুঁয়েছে। স্মার্ত নিয়মে প্রথম দিনটি ধরা হয়।',
    why_trisparsha: 'এই সূর্যোদয়ে একাদশী নির্মল, আর দ্বাদশী পরের সূর্যোদয়ের আগেই শেষ হয়ে যাচ্ছে (ত্রিস্পর্শা)। তাই এই দিনেই উপবাস।',
    why_unmilani: 'একাদশী দুই সূর্যোদয় ছুঁয়েছে, তাই দ্বিতীয় দিনে উপবাস।',
    'why_unmilani-trisparsha': 'একাদশী দুই সূর্যোদয় ছুঁয়েছে এবং সেদিন তিনটি তিথিরই স্পর্শ পড়েছে, তাই দ্বিতীয় দিনে উপবাস।',
    why_viddha: 'একাদশীর দিনটিতে দশমীর ছোঁয়া ছিল, তাই উপবাস দ্বাদশীর দিনে।',
    why_md: 'মহাদ্বাদশী এলে সে-ই একাদশীর উপবাসের জায়গা নেয়।',
    daysSub: 'প্রতিটি দিন ধরা হয় এক সূর্যোদয় থেকে পরের সূর্যোদয় পর্যন্ত। তিথি যেকোনো সময় বদলাতে পারে, তাই প্রতিটি বদলের সময় লেখা আছে।',
    prHead: 'পারণের নিয়ম সহজ ভাষায়',
    prBasicH: 'পারণ (উপবাস ভাঙা) নিয়ে মূল কথা',
    prB1: 'উপবাসের পরের দিন পারণ করুন, তবে সূর্যোদয়ের আগে কখনোই নয়।',
    prB2: 'পারণ হবে দ্বাদশী থাকতে থাকতেই, কারণ দ্বাদশীতেই উপবাস পূর্ণ হয়। (সূর্যোদয়ের আগেই দ্বাদশী শেষ হয়ে গেলে, যেমন ত্রিস্পর্শায়, সূর্যোদয়ের পরে পারণ করুন।)',
    prB3V: 'বৈষ্ণব (ইসকন / GCAL): দিনের প্রথম এক-তৃতীয়াংশ অথবা দ্বাদশী শেষ হওয়া, এই দুইয়ের যেটি আগে আসে, তার মধ্যে পারণ সেরে নিন।',
    prB3S: 'স্মার্ত: প্রাতঃকালে (দিনের প্রথম এক-পঞ্চমাংশ) এবং দ্বাদশী শেষ হওয়ার আগে পারণ করুন। মধ্যাহ্নে পারণ কেবল তখনই, যখন আর উপায় থাকে না।',
    prB4: 'হরিবাসরের মধ্যে কখনো পারণ করবেন না (নিচে বলা আছে)।',
    hvH: 'হরিবাসর কী?',
    hvT: 'দ্বাদশী তিথিকে চার ভাগে ভাগ করলে প্রথম ভাগটির নাম হরিবাসর, অর্থাৎ শ্রীহরির নিজের সময়। এই সময়ে উপবাস ভাঙা নিষেধ। তাই হরিবাসর শেষ না হওয়া পর্যন্ত অপেক্ষা করুন, তারপর পারণ করুন। দ্বাদশী ২৪ ঘণ্টার হলে হরিবাসর তার প্রথম ৬ ঘণ্টা।',
    prAppH: 'আপনার তারিখে কোন নিয়ম কীভাবে কাজ করল',
    prSr: tm => 'সূর্যোদয়ের নিয়ম: পারণের দিন সূর্যোদয় ' + tm + '। এর আগে পারণ করা যায় না।',
    prHvWait: (a, b) => 'হরিবাসরের কারণে অপেক্ষা: দ্বাদশী শুরু হয়েছিল ' + a + ', তাই হরিবাসর চলবে ' + b + ' পর্যন্ত, সূর্যোদয়ের পরেও। তাই ' + b + ' পর্যন্ত অপেক্ষা করতে হবে।',
    prHvOver: (a, b) => 'হরিবাসর আপনাকে অপেক্ষা করাচ্ছে না: এটি ' + a + ' থেকে ' + b + ' পর্যন্ত ছিল, অর্থাৎ সূর্যোদয়ের আগেই শেষ।',
    prHvSkip: (a, b) => 'এই ধরনের দিনে হরিবাসর (' + a + ' থেকে ' + b + ') বাধা হয় না। পারণ শুরু হয় সূর্যোদয় থেকেই।',
    prOpenOther: tm => 'একটি বিশেষ নিয়মের কারণে পারণের সময় শুরু হচ্ছে ' + tm + ' থেকে (নিচের সারণি দেখুন)।',
    prDvSet: tm => 'দ্বাদশীর নিয়ম: দ্বাদশী শেষ হচ্ছে ' + tm + '-এ। এর মধ্যেই পারণ শেষ করতে হবে, এটিই আপনার শেষ সীমা।',
    prDvLater: tm => 'দ্বাদশীর নিয়ম: দ্বাদশী শেষ হচ্ছে ' + tm + '-এ, যা অন্য সীমাগুলির পরে, তাই এখানে কোনো বাধা নেই।',
    prDvOver: tm => 'দ্বাদশীর নিয়ম: সূর্যোদয়ের আগেই দ্বাদশী (' + tm + ') শেষ হয়ে গেছে, তাই এটি আর বাধা নয়। (ত্রিস্পর্শায় এবং দশমী-বিদ্ধা একাদশীর পরের দ্বাদশীর উপবাসে এমনটা হয়।)',
    prLimV: (tm, set) => 'এক-তৃতীয়াংশের নিয়ম (বৈষ্ণব): দিনের প্রথম তৃতীয়াংশ শেষ হচ্ছে ' + tm + '-এ।' + (set ? ' এটিই আপনার শেষ সীমা।' : ' এটি অন্য সীমার পরে, তাই বাধা নয়।'),
    prLimS: (tm, set) => 'প্রাতঃকালের নিয়ম (স্মার্ত): দিনের প্রথম পঞ্চমাংশ শেষ হচ্ছে ' + tm + '-এ।' + (set ? ' এটিই আপনার শেষ সীমা।' : ' এটি অন্য সীমার পরে, তাই বাধা নয়।'),
    prTr: (tm, set) => 'ত্রয়োদশীর নিয়ম: উপবাস হয়েছে দ্বাদশীর দিনে, তাই ত্রয়োদশী শেষ হওয়ার (' + tm + ') আগে পারণ করুন।' + (set ? ' এটিই আপনার শেষ সীমা।' : ' এটি অন্য সীমার পরে।'),
    prOtherEnd: tm => 'একটি বিশেষ নিয়মের কারণে পারণের সময় শেষ হচ্ছে ' + tm + '-এ (নিচের সারণি দেখুন)।',
    prOpenEnd: 'এই পারণের কোনো শেষ সীমা নেই। শুরুর পর যখন সুবিধা, তখনই পারণ করতে পারেন।',
    prFinal: w => 'ফলাফল: আপনার পারণের সময় ' + w + '।'
  });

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
    sc.forEach(c => rows.push([c.l, fDT(c.t, 'up'), c.t === ws ? t('efOpen') : (c.t <= ws ? t('efOver') : t('efNA')), c.k, c.t === ws]));
    ec.forEach(c => rows.push([c.l, fDT(c.t, 'down'), (we !== null && c.t === we) ? t('efClose') : (c.t <= ws ? t('efBefore') : t('efLater')), c.k, we !== null && c.t === we]));
    return { summary: s, rows };
  }

  // ── Mahatmya (glory) of each Ekadashi: data lives in ekadashi-mahatmya.js (window.EKADASHI_MAHATMYA) ──
  const MAHK = [['kamada', 'varuthini'], ['mohini', 'apara'], ['nirjala', 'yogini'], ['devshayani', 'kamika'], ['putrada_shravana', 'aja'], ['parsva', 'indira'],
    ['papankusha', 'rama'], ['prabodhini', 'utpanna'], ['mokshada', 'saphala'], ['putrada_pausha', 'sattila'], ['jaya', 'vijaya'], ['amalaki', 'papamochani']];
  const MAHA = ['padmini', 'parama'];
  const MAHL = { en: ['Mahatmya (glory)', 'Story', 'Fruit'], hi: ['माहात्म्य', 'कथा', 'फल'], bn: ['মাহাত্ম্য', 'কথা', 'ফল'] };
  function mahatmyaHTML(ev) {
    const D = typeof window !== 'undefined' && window.EKADASHI_MAHATMYA;
    if (!D) return '';
    const p = ev.shukla ? 0 : 1, key = ev.adhika ? MAHA[p] : (MAHK[ev.month] || [])[p];
    const m = D.find(x => x.k === key);
    if (!m) return '';
    const tx = m[LG] || m.en, L = MAHL[LG] || MAHL.en;
    const KT = typeof window !== 'undefined' && window.EKADASHI_KATHA, kt = KT && KT[key] && KT[key][LG];
    if (kt) return '<details class="ek-more ek-why ek-mah"><summary>🪷 ' + L[0] + '</summary>' +
      kt.split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => '<div class="ek-mp">' + x.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</div>').join('') + '</details>';
    return '<details class="ek-more ek-why ek-mah"><summary>🪷 ' + L[0] + '</summary>' +
      '<div class="ek-mp"><b>' + L[1] + '</b> · ' + tx.story + '</div><div class="ek-mp"><b>' + L[2] + '</b> · ' + tx.fruit + '</div>' +
      (m.source ? '<div class="ek-mp ek-ms">' + m.source + ' Purana</div>' : '') + '</details>';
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
    const days = []; curLocKey = '|' + lat.toFixed(3) + '|' + lng.toFixed(3);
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
      const dd = D[s.i], d = vn(dd.date);
      if (s.why === 'viddha') {
        const ov = Math.max(1, Math.round((ev.Es - dd.arun) * 1440));
        notes.push(t('viddhaSkip', d, fTjd(dd.arun), tn(dd.A), fTjd(ev.Es), nf(ov), fT(dd.srD)));
      } else if (s.why === 'unmilani') {
        notes.push(t('unmilaniSkip', d, fT(dd.srD), fT(D[s.i + 1].srD), fVS(ev.Es), fVS(ev.Ee)));
      } else {
        const m = md[s.i + 1];
        notes.push(t('mahaSkip', d, vn(D[s.i + 1].date), kindFull(m.kind, m)));
      }
    });
    {
      const dF = D[fast], dN = D[fast + 1], dP = D[fast - 1];
      if (kind === 'unmilani' || kind === 'unmilani-trisparsha') notes.push(t('kUnmilani', vn(dP.date), fT(dP.srD), tn(dP.A), vn(dF.date), fT(dF.srD), fVS(ev.Es), fVS(ev.Ee)));
      if (kind === 'trisparsha' || kind === 'unmilani-trisparsha') notes.push(t('kTrisparsha', fT(dF.srD), vn(dF.date), tn(dF.T), fT(dN.srD), vn(dN.date), tn(dN.T), fVS(ev.Ee), fVS(ev.De)));
      if (kind === 'vyanjuli') notes.push(t('kVyanjuli', vn(dF.date), fT(dF.srD), vn(dN.date), fT(dN.srD), fVS(ev.Ee), fVS(ev.De), tn(dP.A), tn(dP.T)));
      if (kind === 'paksha' && pvData) notes.push(t('kPaksha', tn(ev.shukla ? 14 : 29), fVS(pvData.Ps), fVS(pvData.Pe), pvData.srs.map(x => t('srOn', fT(x), vn(x))).join(t('and')), vn(dF.date), fT(dF.srD)));
      if (kind === 'maha') {
        const ne = nakEnd(dF.sr), nk = nakName(mdinfo.ni);
        notes.push(t('kMaha', kindFull('maha', mdinfo), vn(dF.date), fT(dF.srD), nk, fT(dN.srD), fVS(ne)) + (mdinfo.name === 'Vijaya' ? '' : t('kMahaSS', tn(dF.Ts))) + t('kMahaEnd'));
      }
      if (kind === 'viddha' && skipped.length === 0) {
        const dY = dP;  // the day whose sunrise/Arunodaya was still Dashami
        notes.push(t('kViddhaNoSkip', fVS(ev.Es), fVS(ev.Ee), vn(dY.date), fTjd(dY.arun), fT(dY.srD), tn(dY.A)));
      }
      if (kind === 'viddha') notes.push(t('kViddhaFast', vn(dF.date), fT(dF.srD), tn(dF.T)));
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
    return { fast, kind, mdinfo, notes, win, hvEnd, pratEnd: third, trE, Ne, winWhy: explainWindow(ws, we, rawWe, sc, ec, nullWhy) };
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
      if (d.T === (ev.shukla ? 10 : 25)) { const x = m(ev.Es - d.arun); if (x < 6) out.push(t('b1', nf(Math.max(1, Math.round(x))), vn(d.date))); }
    });
    days.forEach(d => { const a = m(ev.Ee - d.sr), b = m(ev.Es - d.sr); if (a < 6 || b < 6) out.push(t('b2', vn(d.date))); });
    return out.slice(0, 2);
  }

  function analyse(ev, lat, lng, trad) {
    const days = buildDays(ev, lat, lng);
    const a = trad === 'smarta' ? analyseSmarta(ev, days) : analyseVaishnava(ev, days, lat, lng);
    const fast = a.fast, P = fast + 1;
    const notes = a.notes.concat(borderline(ev, days));
    return {
      ev, days, fast, P, kind: a.kind, md: a.mdinfo, notes, nMain: a.notes.length, pnotes: [], trad,
      fastDay: days[fast], paranaDay: days[P],
      win: a.win, winWhy: a.winWhy, trE: a.trE, Ne: a.Ne, hvEnd: a.hvEnd, dvStart: ev.Ee, dvEnd: ev.De, pratEnd: a.pratEnd,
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
  function fDShort(jd) { const d = jdToDate(jd); return sd(d) + ', ' + fT(d); }   // date + time: only for the data tables
  function fDV(jd) { const d = jdToDate(jd); return sd(d) + ' (' + vaarOfJD(jd).toLocaleDateString(LOC[LG], { weekday: 'short' }) + '), ' + fT(d); }   // date (vaar at that moment), time: tithi table
  function fVS(jd) { return vaarTag(jd) + ', ' + fT(jdToDate(jd)); }   // vaar + time: used in every explanation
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
#ekadashi-view .ek-wnote{font-size:11.5px;color:var(--td,#8089B8);margin-top:3px;line-height:1.4}
#ekadashi-view details.ek-more{margin-top:9px}
#ekadashi-view details.ek-more summary{font-size:11px;color:var(--a2,#B8C4F5);cursor:pointer;padding:4px 0;list-style:none}
#ekadashi-view details.ek-more summary::-webkit-details-marker{display:none}
#ekadashi-view details.ek-more summary:before{content:'▸ ';}
#ekadashi-view details.ek-more[open] summary:before{content:'▾ ';}
#ekadashi-view .ek-tbl{width:100%;border-collapse:collapse;margin-top:4px}
#ekadashi-view .ek-tbl td{font-size:12.5px;padding:5px 0;border-top:1px solid rgba(184,196,245,.1);vertical-align:top}
#ekadashi-view .ek-tbl td:first-child{color:var(--td,#8089B8);padding-right:10px;width:42%}
#ekadashi-view .ek-note{font-size:13px;line-height:1.65;color:#ffe3c6;margin-top:8px;padding:9px 11px;border-radius:0 10px 10px 0;border-left:4px solid #F5D17A;background:rgba(245,209,122,.10)}
#ekadashi-view .ek-why{background:rgba(255,170,110,.06);border-radius:12px;padding:2px 9px 8px}
#ekadashi-view .ek-why summary{color:#ffbe8a;font-weight:700}
#ekadashi-view .ek-mah .ek-mp{font-size:12.5px;line-height:1.6;margin:7px 0 2px}
#ekadashi-view .ek-mah .ek-mp b{color:#ffbe8a}
#ekadashi-view .ek-mah .ek-ms{font-size:10.5px;opacity:.65}
#ekadashi-view .ek-defh{font-size:11.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#ffbe8a;margin-top:9px}
#ekadashi-view .ek-def{font-size:13.5px;line-height:1.7;color:var(--tl,#ECEEFB);margin-top:4px;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.2)}
#ekadashi-view .ek-dtbl{width:100%;border-collapse:collapse;margin-top:8px;table-layout:fixed}
@media (max-width:600px){#ekadashi-view .ek-dtbl td{font-size:10.5px;padding:4px 2px}#ekadashi-view .ek-dtbl th{padding:3px 2px}#ekadashi-view .ek-dtbl .ek-tp{font-size:10px;padding:1px 4px}}
#ekadashi-view .ek-dtbl th{font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--td,#8089B8);text-align:left;padding:3px 4px;font-weight:600}
#ekadashi-view .ek-dtbl td{font-size:12.5px;line-height:1.35;padding:5px 4px;border-top:1px solid rgba(184,196,245,.1);vertical-align:top}
#ekadashi-view .ek-dtbl tr.ek-hl td{background:rgba(245,209,122,.09)}
#ekadashi-view .ek-mtbl td:nth-child(2){white-space:nowrap;padding-right:8px}
#ekadashi-view .ek-mtbl td:first-child{width:34%}
#ekadashi-view .ek-mtbl td:nth-child(3){color:var(--td,#8089B8);font-size:11.5px;line-height:1.4}
#ekadashi-view .ek-mtbl tr.ek-hl td{background:rgba(245,209,122,.09)}
#ekadashi-view .ek-mtbl tr.ek-hl td:nth-child(3){color:var(--gold,#F5D17A);font-weight:600}
#ekadashi-view .ek-bt{background:transparent;font-family:inherit;cursor:pointer}
#ekadashi-view .ek-expl{margin-top:14px;padding:14px 15px 10px;border-radius:14px;background:linear-gradient(160deg,rgba(255,170,110,.11),rgba(245,209,122,.05));border:1px solid rgba(255,170,110,.28)}
#ekadashi-view .ek-expl-k{display:inline-block;font-size:10.5px;font-weight:700;letter-spacing:.06em;color:#ffbe8a;padding:3px 10px;border-radius:10px;border:1px solid rgba(255,170,110,.5);margin-bottom:6px}
#ekadashi-view .ek-expl-q{font-size:14px;font-weight:700;color:#ffd9b0;margin:12px 0 5px}
#ekadashi-view .ek-expl-p{font-size:14px;line-height:1.85;color:var(--tl,#ECEEFB);margin:0 0 8px;padding-left:11px;border-left:2px solid rgba(255,170,110,.35)}
#ekadashi-view .ek-flash{animation:ekflash 1.6s ease-out}
@keyframes ekflash{0%{box-shadow:0 0 0 3px rgba(245,209,122,.55)}100%{box-shadow:0 0 0 3px rgba(245,209,122,0)}}
#ekadashi-view .ek-legend{font-size:11.5px;line-height:1.5;color:var(--td,#8089B8);margin-top:5px}
#ekadashi-view .ek-foot{font-size:10.5px;line-height:1.5;color:var(--td,#8089B8);text-align:center;margin-top:14px}
#ekadashi-view .ek-steps p,#ekadashi-view .ek-def p{margin:0 0 6px}
#ekadashi-view .ek-q{font-size:13px;font-weight:700;color:#ffbe8a;margin:10px 0 3px}
#ekadashi-view .ek-steps p{font-size:13.5px;line-height:1.65}
#ekadashi-view .ek-verdict,#ekadashi-view .ek-res{font-size:14px;font-weight:700;line-height:1.5;color:var(--gold,#F5D17A);background:rgba(245,209,122,.09);border-radius:10px;padding:8px 10px;margin-top:10px}
#ekadashi-view .ek-res{color:#9be7b4;background:rgba(155,231,180,.09)}
#ekadashi-view .ek-day{border:1px solid rgba(184,196,245,.16);border-radius:12px;padding:7px 9px 8px;margin-top:8px;background:rgba(0,0,0,.14)}
#ekadashi-view .ek-day.ek-hl{border-color:rgba(245,209,122,.55);background:rgba(245,209,122,.08)}
#ekadashi-view .ek-day.ek-pd{border-color:rgba(155,231,180,.5);background:rgba(155,231,180,.07)}
#ekadashi-view .ek-day-h{font-size:12.5px;font-weight:700;display:flex;justify-content:space-between;gap:6px;align-items:center}
#ekadashi-view .ek-tag{font-size:9px;letter-spacing:.06em;font-weight:700;padding:2px 7px;border-radius:9px;border:1px solid;white-space:nowrap}
#ekadashi-view .ek-tag.f{color:#F5D17A;border-color:rgba(245,209,122,.6)}
#ekadashi-view .ek-tag.p{color:#9be7b4;border-color:rgba(155,231,180,.6)}
#ekadashi-view .ek-dt{width:100%;border-collapse:collapse;margin-top:5px}
#ekadashi-view .ek-dt td{font-size:11px;padding:3px 0;vertical-align:top}
#ekadashi-view .ek-dt td:first-child{color:var(--td,#8089B8);padding-right:8px;width:52%}
#ekadashi-view .ek-dt td:last-child{font-weight:600}
#ekadashi-view .ek-chg{font-size:11px;line-height:1.4;margin-top:4px;color:#ffd7b0;padding-left:8px;border-left:2px solid rgba(255,170,110,.45)}
#ekadashi-view .ek-chg.ek-dim{color:var(--td,#8089B8);border-left-color:rgba(184,196,245,.2)}
#ekadashi-view .ek-ul{margin:4px 0 0;padding-left:16px;font-size:13px;line-height:1.6}
#ekadashi-view .ek-ul li{margin-bottom:5px}
#ekadashi-view .ek-leg{display:flex;flex-wrap:wrap;gap:5px 10px;margin:7px 0 2px}
#ekadashi-view .ek-lg{font-size:11.5px;display:inline-flex;align-items:center;gap:5px;color:var(--tl,#ECEEFB)}
#ekadashi-view .ek-lg i{width:12px;height:12px;border-radius:4px;display:inline-block}
#ekadashi-view .ek-rib,#ekadashi-view .ek-bar{position:relative;overflow:hidden;background:#1b1f38;border-radius:9px}
#ekadashi-view .ek-rib{height:34px;margin-top:8px}
#ekadashi-view .ek-bar{height:14px;margin-top:6px;border-radius:7px}
#ekadashi-view .ek-sg{position:absolute;top:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;color:#10131f;white-space:nowrap;overflow:hidden}
#ekadashi-view .ek-bar .ek-sg{font-size:10px}
#ekadashi-view .ek-nt{position:absolute;top:0;bottom:0;background:rgba(8,10,28,.55)}
#ekadashi-view .ek-mk{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:#fff;opacity:.95}
#ekadashi-view .ek-mk.ss{background:#ff9a6b}
#ekadashi-view .ek-bar2{position:relative;height:4px;margin-top:3px;border-radius:2px;background:rgba(184,196,245,.12)}
#ekadashi-view .ek-bar2 b{position:absolute;top:0;bottom:0;border-radius:2px;background:#b9a6ff}
#ekadashi-view .ek-hrs{position:relative;height:11px;margin-top:2px}
#ekadashi-view .ek-hrs span{position:absolute;transform:translateX(-50%);font-size:9px;color:var(--td,#8089B8)}
#ekadashi-view .ek-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
#ekadashi-view .ek-ch{font-size:11.5px;line-height:1;padding:4px 7px;border-radius:8px;background:rgba(255,255,255,.07);white-space:nowrap;display:inline-flex;align-items:center;gap:4px}
#ekadashi-view .ek-ch.bm{background:rgba(185,166,255,.18);color:#d9ceff}
#ekadashi-view .ek-ch.sr{background:rgba(255,206,120,.16);color:#ffd99a}
#ekadashi-view .ek-ch.ss{background:rgba(255,154,107,.16);color:#ffb892}
#ekadashi-view .ek-tc{position:relative;isolation:isolate;border:1px solid var(--c);color:var(--td,#B8C4F5)}
#ekadashi-view .ek-tc:before,#ekadashi-view .ek-tp:before{content:'';position:absolute;inset:0;background:var(--c);opacity:.2;border-radius:inherit;z-index:-1}
#ekadashi-view .ek-tc i{width:8px;height:8px;border-radius:50%;background:var(--c);display:inline-block}
#ekadashi-view .ek-tc b{color:var(--c);font-weight:800}
#ekadashi-view .ek-chg2{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-top:4px;font-size:11.5px}
#ekadashi-view .ek-chg2.ek-dim{color:var(--td,#8089B8)}
#ekadashi-view .ek-ct{color:var(--td,#B8C4F5);font-weight:600}
#ekadashi-view .ek-tp{position:relative;isolation:isolate;border:1px solid var(--c);color:var(--c);font-weight:800;padding:2px 7px;border-radius:7px}
#ekadashi-view .ek-ar{color:var(--td,#8089B8)}
#ekadashi-view .ek-dl{display:flex;margin-top:3px}
#ekadashi-view .ek-dl span{flex:1;text-align:center;font-size:11px;color:var(--td,#B8C4F5)}
#ekadashi-view .ek-dl span.f{color:#F5D17A;font-weight:800}
#ekadashi-view .ek-dl span.p{color:#9be7b4;font-weight:800}
#ekadashi-view .ek-bl{position:relative;height:15px;margin-top:6px;font-size:11px;font-weight:700;white-space:nowrap}
#ekadashi-view .ek-bl span{position:absolute;top:0}
#ekadashi-view .ek-track{position:relative;height:9px;border-radius:5px;background:rgba(184,196,245,.1)}
#ekadashi-view .ek-track b{position:absolute;top:0;bottom:0;border-radius:5px}
#ekadashi-view .ek-tri{margin-top:8px;padding:11px 12px 9px;border-radius:12px;background:rgba(0,0,0,.22);border-left:4px solid #F5D17A}
#ekadashi-view .ek-tri-t{font-size:14px;font-weight:700;color:#ffe3c6;line-height:1.5}
#ekadashi-view .ek-tri-s{font-size:13.5px;line-height:1.9;color:var(--tl,#ECEEFB);margin-top:4px}
#ekadashi-view .ek-span{position:relative;height:24px;margin-top:9px;border-radius:8px;overflow:hidden;background:#1b1f38}
#ekadashi-view .ek-span .ek-sg{font-size:12px}
#ekadashi-view .ek-tr{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px}
#ekadashi-view .ek-tr .ek-tp{min-width:74px;text-align:center;font-size:13px;padding:3px 8px}
#ekadashi-view .ek-tr span.tm{color:var(--tl,#ECEEFB);font-weight:600}
#ekadashi-view details.ek-det summary{font-size:12px;color:var(--td,#B8C4F5);padding:6px 0 2px}
#ekadashi-view .ek-dtb{width:100%;border-collapse:collapse;margin-top:10px}
#ekadashi-view .ek-dtb th{font-size:10.5px;font-weight:600;color:var(--td,#8089B8);text-align:left;padding:2px 3px}
#ekadashi-view .ek-dtb td{font-size:12px;padding:6px 3px;border-top:1px solid rgba(184,196,245,.1);vertical-align:middle}
#ekadashi-view .ek-dtb td.dd{font-weight:700;white-space:nowrap;vertical-align:top;padding-top:8px}
#ekadashi-view .ek-dtb td.dd .ek-tag{display:inline-block;margin-top:6px}
#ekadashi-view .ek-dtb td.dd small{display:block;font-size:10.5px;font-weight:500;color:var(--td,#8089B8)}
#ekadashi-view .ek-dtb tr.f td{background:rgba(245,209,122,.10)}
#ekadashi-view .ek-dtb tr.p td{background:rgba(111,214,160,.10)}
#ekadashi-view .ek-dtb .ek-tp{font-size:11.5px;white-space:nowrap}
#ekadashi-view .ek-dtb .ek-cl .tt{font-size:11.5px}
#ekadashi-view .ek-dtb .ek-tp.ek-tch{box-shadow:0 0 0 2px rgba(255,255,255,.6)}
#ekadashi-view .ek-dtb th,#ekadashi-view .ek-dtb td{padding-left:2px;padding-right:2px}
#ekadashi-view .ek-dtw{overflow-x:auto;-webkit-overflow-scrolling:touch}
#ekadashi-view .ek-dtb{table-layout:fixed}
#ekadashi-view .ek-dtb th:nth-child(5),#ekadashi-view .ek-dtb td:nth-child(5){text-align:right;padding-right:4px}
#ekadashi-view .ek-dtb td:nth-child(5) .ek-cl{align-items:flex-end}
#ekadashi-view .ek-dtb tr.ek-sr td{border-top:none;padding:0 4px 12px 2px}
#ekadashi-view .ek-dtb tr.ek-vr td{padding-bottom:3px}
#ekadashi-view .ek-str{position:relative;height:26px}
#ekadashi-view .ek-dtb tr.ek-nk td{padding-bottom:14px}
#ekadashi-view .ek-dtb td.nkl{font-size:10.5px;font-weight:700;color:#5EEAD4;vertical-align:middle}
#ekadashi-view .ek-nstr{height:26px}
#ekadashi-view .ek-dtb tr.ek-np td{border-top:none;padding-top:0;padding-bottom:3px}
@media (max-width:600px){
#ekadashi-view{padding-left:2px;padding-right:2px}
#ekadashi-view .ek-card{padding-left:4px;padding-right:4px}
#ekadashi-view .ek-why{padding-left:2px;padding-right:2px}
#ekadashi-view .ek-dtb th{font-size:8.5px;line-height:1.2;vertical-align:bottom}
#ekadashi-view .ek-dtb td{font-size:10px}
#ekadashi-view .ek-dtb td.dd{font-size:10.5px}
#ekadashi-view .ek-dtb td.dd .ek-tag{font-size:8px;padding:1px 4px;letter-spacing:0}
#ekadashi-view .ek-dtb .ek-cl .tt{font-size:10px}
#ekadashi-view .ek-dtb .ek-tp{font-size:9.5px;padding:1px 3px;border-radius:6px}
#ekadashi-view .ek-dtb tr.ek-np .ek-tp{white-space:normal;text-align:center;line-height:1.2;max-width:100%}
#ekadashi-view .ek-dtb td.nkl{font-size:9px}
#ekadashi-view .ek-dtb .ek-bd{font-size:8.5px}
#ekadashi-view .ek-dtb th,#ekadashi-view .ek-dtb td{padding-left:1px;padding-right:1px}
#ekadashi-view .ek-dtb th:nth-child(5),#ekadashi-view .ek-dtb td:nth-child(5){padding-right:2px}
}
#ekadashi-view .ek-nsg{position:absolute;bottom:4px;height:3px;border-radius:2px;background:var(--c);opacity:.5}
#ekadashi-view .ek-nsg.hl{bottom:3px;height:5px;opacity:1}
#ekadashi-view .ek-sgm{position:absolute;bottom:4px;height:3px;border-radius:2px;background:var(--c);opacity:.5}
#ekadashi-view .ek-sgm.hl{bottom:3px;height:5px;opacity:1}
#ekadashi-view .ek-dot{position:absolute;bottom:1px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:#ff4d5e;box-shadow:0 0 0 2px rgba(18,20,38,.9)}
#ekadashi-view .ek-bd{position:absolute;bottom:11px;transform:translateX(-50%);font-size:9.5px;font-weight:600;line-height:1;color:var(--td,#9aa3cf);white-space:nowrap}
#ekadashi-view .ek-vd{font-size:12.5px;margin-top:6px;color:var(--tl,#ECEEFB)}
#ekadashi-view .ek-vd b{font-weight:700}
#ekadashi-view .ek-dbx{position:relative;height:26px;margin-top:9px}
#ekadashi-view .ek-db,#ekadashi-view .ek-bxo{position:absolute;top:0;bottom:0;box-sizing:border-box;border:2px solid rgba(255,255,255,.8);border-radius:8px}
#ekadashi-view .ek-db{display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:700;color:var(--tl,#ECEEFB);background:rgba(255,255,255,.05);white-space:nowrap}
#ekadashi-view .ek-db.f,#ekadashi-view .ek-bxo.f{border-color:#F5D17A}
#ekadashi-view .ek-db.p,#ekadashi-view .ek-bxo.p{border-color:#6FD6A0}
#ekadashi-view .ek-db.f{color:#F5D17A}
#ekadashi-view .ek-db.p{color:#9be7b4}
#ekadashi-view .ek-rib{height:40px;margin-top:5px}
#ekadashi-view .ek-cl{display:flex;flex-direction:column;align-items:flex-start;gap:3px}
#ekadashi-view .ek-cl .tt{font-size:12.5px;font-weight:600;color:var(--tl,#ECEEFB)}
#ekadashi-view .ek-track b.f{background:#F5D17A}
#ekadashi-view .ek-track b.p{background:#6FD6A0}
#ekadashi-view .ek-track b.h{background:repeating-linear-gradient(45deg,#E5737F 0 5px,#a94b57 5px 10px)}
#ekadashi-view .ek-ul.ek-ap{list-style:none;padding-left:0}
#ekadashi-view .ek-ck{display:inline-block;min-width:18px}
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
  // ── Plain-language explanation builders ─────────────────────
  // Tithi chain Dashami → Chaturdashi (the Ekadashi/Dvadashi times come from the event itself)
  function tithiChain(ev) {
    if (ev._chain) return ev._chain;
    const ek = ev.shukla ? 10 : 25, deg = o => (o * 12) % 360;
    const Ds = crossing(ev.Es - 1.7, deg(ek - 1));
    const T3e = crossing(ev.De + 0.3, deg(ek + 3));
    const T4e = crossing(T3e + 0.3, deg(ek + 4));
    ev._chain = [{ o: ek - 1, s: Ds, e: ev.Es }, { o: ek, s: ev.Es, e: ev.Ee }, { o: ek + 1, s: ev.Ee, e: ev.De }, { o: ek + 2, s: ev.De, e: T3e }, { o: ek + 3, s: T3e, e: T4e }];
    return ev._chain;
  }
  const SPECIAL_KINDS = ['maha', 'vyanjuli', 'paksha', 'unmilani', 'trisparsha', 'unmilani-trisparsha', 'viddha'];
  function selectionHTML(r, defBlock, notes) {
    const D = r.days, ek = r.ev.shukla ? 10 : 25, V = r.trad !== 'smarta';
    const p = x => '<p>' + x + '</p>', q = x => '<div class="ek-q">' + x + '</div>';
    let h = '<div class="ek-defh">' + t(V ? 'ruleHeadV' : 'ruleHeadS') + '</div><div class="ek-def">' + (V ? p(t('ruleV1')) + p(t('ruleV2')) + p(t('ruleV3')) : p(t('ruleS1'))) + '</div>';
    h += '<div class="ek-defh">' + t('chkHead') + '</div><div class="ek-steps">';
    const ekd = []; D.forEach((d, i) => { if (d.T === ek) ekd.push(i); });
    h += q(t('chk1')) + p(ekd.length ? t('chk1yes', ekd.map(i => vn(D[i].date) + ' (' + fT(D[i].srD) + ')').join(', ')) : t('chk1none'));
    if (V) h += q(t('chk2')) + (ekd.length ? ekd.map(i => p(t('chk2row', vn(D[i].date), fTjd(D[i].arun), tn(D[i].A), D[i].A === ek))).join('') : p(t('chk2na')));
    h += q(t('chk3'));
    if (SPECIAL_KINDS.indexOf(r.kind) >= 0) h += p(t('chk3special')) + defBlock + (notes ? '<div class="ek-defh">' + t('dataTitle') + '</div>' + notes : '');
    else h += p(t(V ? 'chk3none' : 'chk3sm')) + notes;
    return h + '</div>';
  }
  function verdictHTML(r) {
    const V = r.trad !== 'smarta';
    const wk = !V ? (r.kind === 'two' ? 'why_two' : 'why_smarta') : (['vyanjuli', 'paksha', 'maha'].indexOf(r.kind) >= 0 ? 'why_md' : 'why_' + r.kind);
    return '<div class="ek-verdict">' + t('verdict', vn(r.fastDay.date), t(wk), fD(r.fastDay.date)) + '</div>';
  }
  // One compact table: a row per day; tithi pill + clock time side by side at Arunodaya, Sunrise and Sunset
  // Underline under one vaar row, laid out on the same x-axis as the four time columns. Every column shows ONE instant
  // (its time + the tithi running then), so that instant occupies the cell's own width (BW px); the time between two
  // instants is spread over the gap between their cells. A change just after a column's time (e.g. 5:13 after 5:09)
  // therefore sits right at the END of that cell, never before it. The last column is right-aligned, so the line ends
  // there, in the colour of the tithi running at the next sunrise. A red dot bridges two tithis, with its time
  // (changes inside this vaar only).
  const isNarrow = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(max-width:600px)').matches;
  function tithiStrip(d, nx, ek, AP) {
    const a = [d.sr, d.ss, nx.arun, nx.sr], j0 = d.sr, j1 = nx.sr, BW = isNarrow() ? 54 : 66;
    const pos = jd => {
      let k = 0; while (k < 2 && jd > a[k + 1]) k++;
      const f = Math.max(0, Math.min(1, (jd - a[k]) / (a[k + 1] - a[k])));
      const L = { p: AP[k], px: BW }, R = k + 1 === 3 ? { p: 100, px: -BW } : { p: AP[k + 1], px: 0 };
      return { p: L.p + f * (R.p - L.p), px: L.px + f * (R.px - L.px) };
    };
    const cs = o => 'calc(' + o.p.toFixed(3) + '% + ' + o.px.toFixed(2) + 'px)';
    const wd = (l, r) => 'calc(' + (r.p - l.p).toFixed(3) + '% + ' + (r.px - l.px).toFixed(2) + 'px)';
    let cur = d.T, t0 = j0; const segs = [];
    for (let n = 0; n < 5; n++) {
      const fe = crossing(t0, ((cur + 1) * 12) % 360), last = fe >= j1 - 1e-6;
      segs.push({ o: cur, x0: t0, x1: Math.min(fe, j1), last });
      if (last) break;
      t0 = fe; cur = (cur + 1) % 30;
    }
    let h = '';
    segs.forEach((g, i) => {
      const l = i === 0 ? { p: 0, px: 0 } : pos(g.x0), r = g.last ? { p: 100, px: 0 } : pos(g.x1);
      h += '<div class="ek-sgm' + (g.o === ek ? ' hl' : '') + '" style="--c:' + tCol(g.o, ek) + ';left:' + cs(l) + ';width:' + wd(l, r) + '"></div>';
    });
    segs.forEach(g => {
      if (!g.last) h += '<span class="ek-dot" style="left:' + cs(pos(g.x1)) + '"></span><span class="ek-bd" style="left:' + cs(pos(g.x1)) + '">' + fTjd(g.x1, 'down') + '</span>';
    });
    return '<div class="ek-str">' + h + '</div>';
  }
  // Nakshatra line for one vaar (sunrise -> next sunrise): one coloured block per nakshatra the Moon passes through,
  // the nakshatra name above it and the time it ends at each change. Uses the SAME x-axis as tithiStrip, so the two lines align.
  // hiNi = the Mahadvadashi nakshatra (highlighted).
  const nakCol = i => 'hsl(' + Math.round((i * 137.508) % 360) + ',62%,68%)';
  function nakStrip(d, nx, AP, hiNi) {
    const a = [d.sr, d.ss, nx.arun, nx.sr], j0 = d.sr, j1 = nx.sr, BW = isNarrow() ? 54 : 66;
    const pos = jd => {
      let k = 0; while (k < 2 && jd > a[k + 1]) k++;
      const f = Math.max(0, Math.min(1, (jd - a[k]) / (a[k + 1] - a[k])));
      const L = { p: AP[k], px: BW }, R = k + 1 === 3 ? { p: 100, px: -BW } : { p: AP[k + 1], px: 0 };
      return { p: L.p + f * (R.p - L.p), px: L.px + f * (R.px - L.px) };
    };
    const cs = o => 'calc(' + o.p.toFixed(3) + '% + ' + o.px.toFixed(2) + 'px)';
    const wd = (l, r) => 'calc(' + (r.p - l.p).toFixed(3) + '% + ' + (r.px - l.px).toFixed(2) + 'px)';
    let cur = nakIdx(j0 + 1e-6), t0 = j0; const segs = [];
    for (let n = 0; n < 3; n++) {
      const fe = nakEnd(t0 + 1e-6), last = fe >= j1 - 1e-6;
      segs.push({ n: cur, x0: t0, x1: Math.min(fe, j1), last });
      if (last) break;
      t0 = fe; cur = (cur + 1) % 27;
    }
    let h = '';
    segs.forEach((g, i) => {
      const l = i === 0 ? { p: 0, px: 0 } : pos(g.x0), r = g.last ? { p: 100, px: 0 } : pos(g.x1), hl = g.n === hiNi;
      h += '<div class="ek-nsg' + (hl ? ' hl' : '') + '" style="--c:' + nakCol(g.n) + ';left:' + cs(l) + ';width:' + wd(l, r) + '"></div>';
    });
    segs.forEach(g => {
      if (!g.last) h += '<span class="ek-dot" style="left:' + cs(pos(g.x1)) + '"></span><span class="ek-bd" style="left:' + cs(pos(g.x1)) + '">' + fTjd(g.x1, 'down') + '</span>';
    });
    return '<div class="ek-str ek-nstr">' + h + '</div>';
  }
  function dayTable(r) {
    const D = r.days, ek = r.ev.shukla ? 10 : 25, i0 = dayStart(r), maha = r.kind === 'maha', V = r.trad !== 'smarta';
    // Pakshavardhini: the next Purnima/Amavasya must be seen touching TWO sunrises, so keep adding rows until both are on screen
    const pk = r.kind === 'paksha', pidx = r.ev.shukla ? 14 : 29;
    let last = Math.max(i0 + 4, r.P);
    if (pk) for (let j = i0; j < D.length - 1 && j <= i0 + 9; j++) if (D[j].T === pidx) last = Math.max(last, j);
    last = Math.min(last, D.length - 2);
    const aft = (pidx + 1) % 30;   // Pratipada: every table runs up to the first row that shows it
    for (let j = i0; j < D.length - 1 && j <= i0 + 9; j++) { const nj = D[j + 1]; if (D[j].T === aft) { last = Math.max(j, r.P); break; } }
    last = Math.min(last, D.length - 2);
    const cell = (o, d, sr) => '<td><div class="ek-cl"><b class="tt">' + fT(d) + '</b><span class="ek-tp' + (pk && sr && o === pidx ? ' ek-tch' : '') + '" style="--c:' + tCol(o, ek) + '">' + tn(o) + '</span></div></td>';   // ringed = this sunrise touches the Purnima/Amavasya   // time first, the tithi running at that moment below it
    const vaarName = d => d.date.toLocaleDateString(LOC[LG], { weekday: 'short' });   // vaar only: no English date number in the table
    // One row = one vaar = sunrise -> next sunrise. Columns run in time order; the Arunodaya column is the dawn
    // BEFORE the next sunrise, so it still belongs to this vaar (it is the last 96 min of it).
    // Column widths follow the content: the last (next sunrise) column is the narrowest, so nothing is wasted at the right edge
    const W = isNarrow() ? [14, 22, 21, 21, 22] : [13, 24, 24, 24, 15];
    const S = W[1] + W[2] + W[3] + W[4], AP = [0, W[1] / S * 100, (W[1] + W[2]) / S * 100, (W[1] + W[2] + W[3]) / S * 100];
    let h = '<div class="ek-dtw"><table class="ek-dtb"><colgroup>' + W.map(w => '<col style="width:' + w + '%">').join('') + '</colgroup>' +
      '<tr><th></th><th>' + t('srLbl2') + '</th><th>' + t('ssLbl2') + '</th><th>' + t('tAruN') + '</th><th>' + t('nsrLbl') + '</th>' + '</tr>';
    for (let i = i0; i <= last; i++) {
      const d = D[i], nx = D[i + 1], cls = i === r.fast ? 'f' : i === r.P ? 'p' : '';
      // Fast / Parana tag sits right under its own vaar name
      const tag = i === r.fast ? '<div><span class="ek-tag f">' + t('ribFast') + '</span></div>' : i === r.P ? '<div><span class="ek-tag p">' + t('paranaLbl') + '</span></div>' : '';
      h += '<tr class="ek-vr ' + cls + '"><td class="dd">' + vaarName(d) + tag + '</td>' + cell(d.T, d.srD, true) + cell(d.Ts, d.ssD) +
        (nx ? cell(nx.A, new Date(+nx.srD - 96 * 60000)) + cell(nx.T, nx.srD, true) : '<td>\u2014</td><td>\u2014</td>') +
        '</tr>';
      if (nx) h += '<tr class="ek-sr ' + cls + '"><td></td><td colspan="4">' + tithiStrip(d, nx, ek, AP) + '</td></tr>';
      if (nx && maha) {
        const hi = r.mdinfo ? r.mdinfo.ni : -1, np = jd => { const n = nakIdx(jd); return '<td><div class="ek-cl"><span class="ek-tp' + (n === hi ? ' ek-tch' : '') + '" style="--c:' + nakCol(n) + '">' + nakName(n) + '</span></div></td>'; };
        h += '<tr class="ek-np ' + cls + '"><td class="nkl">' + t('nkLine') + '</td>' + np(d.sr) + np(d.ss) + np(nx.arun) + np(nx.sr) + '</tr>';
        h += '<tr class="ek-sr ek-nk ' + cls + '"><td></td><td colspan="4">' + nakStrip(d, nx, AP, hi) + '</td></tr>';
      }
    }
    h += '</table></div>';
    if (maha) h += '<div class="ek-legend">' + t('nkLegend') + '</div>';
    // Dashami-viddha test for an Ekadashi vaar reads the Arunodaya at the END of the previous vaar: say so in words
    if (V) for (let i = Math.max(i0, 1); i <= last; i++) {
      if (D[i].T !== ek) continue;
      h += '<div class="ek-vd">' + t('aruChk', vaarName(D[i]), vaarName(D[i - 1]), fT(new Date(+D[i].srD - 96 * 60000)), tn(D[i].A)) + '</div>';
    }
    // Once the vaar is decided, say which calendar date it is (the date its sunrise falls on)
    const vl = (lbl, d) => '<div class="ek-vd"><b>' + lbl + '</b> \u00b7 ' + t('vaarDate', vaarName(d), sd(d.date)) + '</div>';
    return h + vl(t('ribFast'), D[r.fast]) + vl(t('paranaLbl'), D[r.P]);
  }
  function firstSentence(x) { const m = /^(.+?[.\u0964])(\s|$)/.exec(x || ''); return m ? m[1] : x; }

  // ── Colour code: one colour per tithi, identical in every strip ─────
  const TC = ['#E5737F', '#F5D17A', '#6FD6A0', '#5FB6E8', '#A98BF0', '#E3E6F6'];   // Dashami, Ekadashi, Dvadashi, Trayodashi, Chaturdashi, Purnima/Amavasya
  function tCol(o, ek) { const k = o - (ek - 1); return k === 6 ? '#E8A87C' : (k < 0 || k > 5) ? '#7A83A8' : TC[k]; }   // k = 6: Pratipada
  function tLegend(ek) { let h = '<div class="ek-leg">'; for (let k = 0; k < 6; k++) h += '<span class="ek-lg"><i style="background:' + TC[k] + '"></i>' + tn(ek - 1 + k) + '</span>'; return h + '</div>'; }
  function dayMid(d) { return dateToJD(new Date(d.date.getFullYear(), d.date.getMonth(), d.date.getDate())); }
  const pct = (x, j0, W) => Math.max(0, Math.min(100, (x - j0) / W * 100));
  // Coloured tithi blocks between two instants (the selected span is filled with the tithi colour)
  function segHTML(j0, j1, ev, ek) {
    const ch = tithiChain(ev), W = j1 - j0;
    const cuts = [ch[0].s, ev.Es, ev.Ee, ev.De, ch[3].e, ch[4].e].filter(x => x > j0 + 1e-6 && x < j1 - 1e-6);
    const pts = [j0].concat(cuts, [j1]); let h = '';
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], o = tithiOrd((a + b) / 2), w = (b - a) / W * 100;
      h += '<div class="ek-sg" style="left:' + ((a - j0) / W * 100).toFixed(2) + '%;width:' + w.toFixed(2) + '%;background:' + tCol(o, ek) + '">' + (w >= (W > 2 ? 11 : 24) ? tn(o) : '') + '</div>';
    }
    return h;
  }
  // 5-day timeline: tithi colours on one axis; each date is a box from sunrise to the next sunrise,
  // so a box that covers 2 or 3 tithis shows it at a glance. Fast / Hari Vasara / Parana bands below.
  function ribbonHTML(r, i0) {
    const D = r.days, ev = r.ev, ek = ev.shukla ? 10 : 25, N = Math.min(5, D.length - 1 - i0);
    const j0 = D[i0].sr, j1 = D[i0 + N].sr, W = j1 - j0, P = x => pct(x, j0, W);
    const pos = i => { const l = P(D[i].sr), w = P(D[i + 1].sr) - l; return 'left:calc(' + l.toFixed(2) + '% + 1.5px);width:calc(' + w.toFixed(2) + '% - 3px)'; };
    const cl = i => i === r.fast ? ' f' : i === r.P ? ' p' : '';
    let h = '<div class="ek-defh">' + t('ribHead') + '</div>' + tLegend(ek) + '<div class="ek-dbx">';
    for (let i = i0; i < i0 + N; i++) h += '<div class="ek-db' + cl(i) + '" style="' + pos(i) + '">' + D[i].date.toLocaleDateString(LOC[LG], { weekday: 'short', day: 'numeric' }) + '</div>';
    h += '</div><div class="ek-rib">' + segHTML(j0, j1, ev, ek);
    for (let i = i0; i < i0 + N; i++) h += '<i class="ek-bxo' + cl(i) + '" style="' + pos(i) + '"></i>';
    h += '</div>';
    const band = (cls, col, a, b, txt) => {
      a = Math.max(a, j0); b = Math.min(b, j1); const l = P(a), w = P(b) - l, right = l > 55;
      return '<div class="ek-bl"><span style="color:' + col + ';' + (right ? 'right:' + (100 - P(b)).toFixed(2) + '%' : 'left:' + l.toFixed(2) + '%') + '">' + txt + '</span></div>' +
        '<div class="ek-track"><b class="' + cls + '" style="left:' + l.toFixed(2) + '%;width:' + w.toFixed(2) + '%"></b></div>';
    };
    h += band('f', '#F5D17A', D[r.fast].sr, D[r.P].sr, t('ribFast') + ' \u00b7 ' + fT(D[r.fast].srD) + ' \u2192 ' + fT(D[r.P].srD));
    if (r.hvEnd && r.hvEnd > ev.Ee) h += band('h', '#f0909a', ev.Ee, r.hvEnd, t('ribHv') + ' \u00b7 ' + fDShort(ev.Ee) + ' \u2192 ' + fTjd(r.hvEnd, 'up'));
    if (r.win && r.win.start !== null && r.win.start !== undefined) {
      const we = (r.win.end === null || r.win.end === undefined) ? D[r.P].ss : r.win.end;
      h += band('p', '#9be7b4', r.win.start, we, t('ribPar') + ' \u00b7 ' + fTjd(r.win.start, 'up') + ' \u2013 ' + fTjd(we, 'down'));
    }
    return h;
  }
  // Compact visual for a sunrise-to-sunrise day that holds several tithis (Trisparsha)
  function spanCard(r) {
    if (r.kind !== 'trisparsha' && r.kind !== 'unmilani-trisparsha') return '';
    const D = r.days, ev = r.ev, ek = ev.shukla ? 10 : 25, a = D[r.fast].sr, b = D[r.fast + 1].sr, ch = tithiChain(ev);
    const pill = o => '<span class="ek-tp" style="--c:' + tCol(o, ek) + '">' + tn(o) + '</span>';
    const tm = jd => fVS(jd);
    const oE = tithiOrd(a + 1e-5), oT = tithiOrd(b - 1e-5);
    let rows = '';
    ch.forEach(c => {
      const s0 = Math.max(c.s, a), e0 = Math.min(c.e, b);
      if (e0 - s0 < 1e-6) return;
      const txt = c.s <= a + 1e-6 ? t('triEnds', tm(e0)) : c.e >= b - 1e-6 ? t('triBegins', tm(s0)) : t('triFull', tm(s0), tm(e0));
      rows += '<div class="ek-tr">' + pill(c.o) + '<span class="tm">' + txt + '</span></div>';
    });
    return '<div class="ek-tri"><div class="ek-tri-t">' + kindFull(r.kind, r.md) + '</div>' +
      '<div class="ek-tri-s">' + t('triIntro', '\u2600 ' + tm(a), pill(oE), '\u2600 ' + tm(b), pill(oT)) + '</div>' +
      '<div class="ek-span">' + segHTML(a, b, ev, ek) + '</div>' + rows +
      '<div class="ek-tri-t" style="margin-top:9px;font-size:13px">' + t('triEnd') + '</div></div>';
  }
  function dayStart(r) { let i0 = 0; r.days.forEach((d, i) => { if (d.sr < r.ev.Es) i0 = i; }); return i0; }

  function timelineHTML(r) {
    const ev = r.ev, ek = ev.shukla ? 10 : 25, ch = tithiChain(ev);
    let h = '<div class="ek-defh">' + t('tlHead') + '</div><table class="ek-dtbl"><colgroup><col style="width:26%"><col style="width:37%"><col style="width:37%"></colgroup><tr><th>' + t('tlTithi') + '</th><th>' + t('tlBegin') + '</th><th>' + t('tlEnd') + '</th></tr>';
    // Purnima / Amavasya (the tithi after Chaturdashi) gets its own row too, so its start and end can be read directly
    const pS = ch[4].e, pE = crossing(pS + 0.3, (((ek + 5) * 12) % 360));
    ch.concat([{ o: ek + 4, s: pS, e: pE }]).forEach(c => { h += '<tr' + (c.o === ek ? ' class="ek-hl"' : '') + '><td><span class="ek-tp" style="--c:' + tCol(c.o, ek) + '">' + tn(c.o) + '</span></td><td>' + fDV(c.s) + '</td><td>' + fDV(c.e) + '</td></tr>'; });
    return h + '</table>';
  }
  // Which Parana rules actually decided this window: [icon, text]
  function paranaLines(r) {
    const dp = r.paranaDay, w = r.win, ev = r.ev, V = r.trad !== 'smarta', L = [];
    const nul = x => x === null || x === undefined;
    const same = (a, b) => !nul(a) && !nul(b) && Math.abs(a - b) < 1e-6;
    const hv1 = r.hvEnd;
    L.push(['🌅', t('prSr', fT(dp.srD))]);
    if (same(w.start, hv1) && hv1 > dp.sr) L.push(['⏳', t('prHvWait', fDT(ev.Ee, 'up'), fDT(hv1, 'up'))]);
    else if (hv1 <= dp.sr) L.push(['✔', t('prHvOver', fDT(ev.Ee, 'up'), fDT(hv1, 'up'))]);
    else L.push(['•', t('prHvSkip', fDT(ev.Ee, 'up'), fDT(hv1, 'up'))]);
    if (!same(w.start, hv1) && !same(w.start, dp.sr)) L.push(['•', t('prOpenOther', fTjd(w.start, 'up'))]);
    if (w.end === null) { L.push(['•', t('prOpenEnd')]); return L; }
    if (ev.De <= dp.sr) L.push(['✔', t('prDvOver', fDT(ev.De, 'down'))]);
    else if (same(w.end, ev.De)) L.push(['⏳', t('prDvSet', fDT(ev.De, 'down'))]);
    else L.push(['•', t('prDvLater', fDT(ev.De, 'down'))]);
    const sl = same(w.end, r.pratEnd);
    L.push([sl ? '⏳' : '•', t(V ? 'prLimV' : 'prLimS', fTjd(r.pratEnd, 'down'), sl)]);
    if (!nul(r.trE)) { const st = same(w.end, r.trE); L.push([st ? '⏳' : '•', t('prTr', fDT(r.trE, 'down'), st)]); }
    if (!same(w.end, ev.De) && !sl && !same(w.end, r.trE)) L.push(['•', t('prOtherEnd', fTjd(w.end, 'down'))]);
    return L;
  }
  function paranaHTML(r, wtbl, wn) {
    const V = r.trad !== 'smarta', li = x => '<li>' + x + '</li>';
    let h = '<div class="ek-defh">' + t('prBasicH') + '</div><ul class="ek-ul">' + li(t('prB1')) + li(t('prB2')) + li(t(V ? 'prB3V' : 'prB3S')) + li(t('prB4')) + '</ul>';
    h += '<div class="ek-defh">' + t('hvH') + '</div><div class="ek-def">' + t('hvT') + '</div>';
    h += '<div class="ek-defh">' + t('prAppH') + '</div><ul class="ek-ul ek-ap">' + paranaLines(r).map(x => '<li><span class="ek-ck">' + x[0] + '</span> ' + x[1] + '</li>').join('') + '</ul>';
    h += '<div class="ek-res">' + t('prFinal', paranaLabel(r)) + '</div>';
    return h;
  }

  function cardHTML(r, now, L, isNext) {
    const ev = r.ev, nm = r.names;
    const past = dayDiff(now, r.paranaDay.date) < 0;
    const pk = t(ev.shukla ? 'shukla' : 'krishna');
    const sub = (L === 'hi' ? nm.hi : nm.bn) + ' · ' + pk + ' · ' + (ev.adhika ? 'Adhika ' : '') + MONTHS[ev.month];
    let badges = '<span class="ek-b ' + (ev.shukla ? 's' : '') + '">' + pk + '</span>';
    const KB = { maha: 1, vyanjuli: 1, paksha: 1, unmilani: 1, trisparsha: 1, 'unmilani-trisparsha': 1, viddha: 1, two: 1 };
    const kbText = r.kind === 'viddha' ? t('bViddha') : r.kind === 'two' ? t('bTwo') : kindFull(r.kind, r.md);
    const isMDk = ['maha', 'vyanjuli', 'paksha', 'unmilani', 'trisparsha', 'unmilani-trisparsha'].indexOf(r.kind) >= 0, isVid = r.kind === 'viddha';
    const special = isMDk || isVid;
    if (KB[r.kind]) {
      if (special) badges += '<button type="button" class="ek-b ek-bt ' + (isVid ? 'w' : 'm') + '">' + kbText + ' ⓘ</button>';
      else badges += '<span class="ek-b m">' + kbText + '</span>';
    }
    const rel = relText(r, now);
    const wn = r.win.note;
    const nt = n => '<div class="ek-note">' + n + '</div>', sc = spanCard(r);
    const notes = r.notes.map(nt).join('');
    const showN = special && !sc, warn = showN ? '' : r.notes.slice(r.nMain === undefined ? r.notes.length : r.nMain).map(nt).join('');
    // For a special type the plain-language explanation (what it is + why it applies to THIS date) is written once,
    // directly under the merged time table, so it is not repeated in the "how the date was chosen" block.
    const whyBlock = '<details class="ek-more ek-why"' + (special ? ' open' : '') + '><summary>' + t('selTitle') + '</summary>' + timelineHTML(r) + dayTable(r) + sc + (special ? '' : (showN ? notes : '') + warn) + verdictHTML(r) + '<details class="ek-more ek-det"><summary>' + t('detail') + '</summary>' + selectionHTML(r, '', special ? '' : (showN ? '' : notes)) + '</details>' + '</details>';
    const ww = r.winWhy || { summary: wn, rows: [] };
    const winBlock = '<details class="ek-more ek-why"><summary>' + t('prHead') + '</summary>' + paranaHTML(r, '', wn) + '</details>';
    // ONE merged table: tithi + sunrise/sunset times and the Parana-window role of each time.
    // Rows that appeared in both old tables (Hari Vasara end, Parana-day sunrise, Dvadashi end, 1/3 daylight end) are shown once.
    const wr = k => ww.rows.find(x => x[3] === k);
    const used = {};
    const mrow = (label, time, w) => { if (w) used[w[3]] = 1; return '<tr' + (w && w[4] ? ' class="ek-hl"' : '') + '><td>' + label + '</td><td>' + time + '</td><td>' + (w ? w[2] : '') + '</td></tr>'; };
    const wSr = wr('sr'), wHv = wr('hv'), wDv = wr('dv'), w3 = wr('third') || wr('pratah');
    let mt = mrow(t('tEk'), fDShort(r.ev.Es) + ' → ' + fDShort(r.ev.Ee), null);
    mt += mrow(t('tDv'), fDShort(r.ev.Ee) + ' → ' + fDShort(r.ev.De), wDv);
    mt += mrow(t('tFastSr'), fT(r.fastDay.srD) + ' (' + t('tAru') + ' ' + fT(new Date(+r.fastDay.srD - 96 * 60000)) + ')', null);
    mt += mrow(wHv ? wHv[0] : t('tHv'), wHv ? wHv[1] : fDShort(r.hvEnd), wHv);
    mt += mrow(t('tParSr'), (wSr ? wSr[1] : fT(r.paranaDay.srD)) + ' / ' + fT(r.paranaDay.ssD), wSr);
    if (w3) mt += mrow(w3[0], w3[1], w3);
    ww.rows.forEach(x => { if (!used[x[3]]) mt += mrow(x[0], x[1], x); });     // any other limit (Trayodashi, Madhyahna, Sunset …)
    // Explanation for the special type, immediately below the table: first what it is, then why it happened on this date.
    const expl = special ? '<div class="ek-expl" id="ek-expl-' + Math.round(r.ev.Es * 100) + '">' +
      '<div class="ek-expl-k">' + kindFull(r.kind, r.md) + '</div>' +
      '<div class="ek-expl-q">' + t('defTitle', kindFull(r.kind, r.md)) + '</div><div class="ek-expl-p">' + defText(r.kind, r.md) + '</div>' +
      (r.notes.length ? '<div class="ek-expl-q">' + t('whyHere') + '</div>' + r.notes.map(n => '<div class="ek-expl-p">' + n + '</div>').join('') : '') +
      '</div>' : '';
    const timeBlock = '<details class="ek-more ek-tm"' + (special ? ' open' : '') + '><summary>' + t('timing') + ' · ' + t('whyWin') + '</summary><table class="ek-tbl ek-mtbl">' + mt + '</table><div class="ek-legend">' + wn + '</div>' + expl + '</details>';
    return '<div class="ek-card' + (isNext ? ' ek-next' : '') + (past ? ' ek-past' : '') + '">' +
      '<div class="ek-top"><div><div class="ek-name">' + (ev.adhika ? 'Adhika ' : '') + nm.en + ' Ekadashi</div><div class="ek-sub">' + sub + '</div></div><div class="ek-badges">' + badges + '</div></div>' +
      '<div class="ek-row ek-fast"><span class="ek-ic">🌅</span><div><div class="ek-lbl">' + t(isMDk ? 'fastMaha' : isVid ? 'fastDv' : 'fastEk') + '</div><div class="ek-val">' + fD(r.fastDay.date) + '</div>' + (rel ? '<div class="ek-rel">' + rel + '</div>' : '') + '</div></div>' +
      '<div class="ek-row ek-paran"><span class="ek-ic">🍚</span><div><div class="ek-lbl">' + t('paranaLbl') + ' · ' + fD(r.paranaDay.date) + '</div><div class="ek-val">' + paranaLabel(r) + '</div><div class="ek-wnote">' + ww.summary + '</div></div></div>' +
      whyBlock + winBlock +
      timeBlock + mahatmyaHTML(ev) +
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
    el.querySelectorAll('.ek-bt').forEach(b => b.addEventListener('click', () => {
      const card = b.closest('.ek-card'), tm = card && card.querySelector('details.ek-tm'), ex = card && card.querySelector('.ek-expl'); if (!tm || !ex) return;
      tm.open = true; ex.classList.remove('ek-flash'); void ex.offsetWidth; ex.classList.add('ek-flash');
      try { ex.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { ex.scrollIntoView(); }
    }));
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
  window._ekHtml = function (lat, lng, from, to, trad, lang) {      // test hook: rendered card HTML per Ekadashi
    LG = lang || 'en'; const now = new Date();
    return genEvents(dateToJD(from), dateToJD(to)).map(ev => cardHTML(analyse(ev, lat, lng, trad || 'vaishnava'), now, LG, false));
  };

  // test hook (Node / console): window._ekEngine.run(lat,lng,fromDate,toDate,'vaishnava')
  window._ekEngine = {
    run: function (lat, lng, from, to, trad, lang) {
      LG = lang || 'en';
      return genEvents(dateToJD(from), dateToJD(to)).map(ev => analyse(ev, lat, lng, trad || 'vaishnava'));
    }
  };
})();
