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

  // ── Explanation helpers (used to show WHY a day / Parana window was chosen) ──
  const TN = ['Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi'];
  function tn(o) { const p = o % 15; return p === 14 ? (o < 15 ? 'Purnima' : 'Amavasya') : TN[p]; }
  function mdLabel(m) { return !m ? '' : m.kind === 'maha' ? m.name : m.kind === 'vyanjuli' ? 'Vyanjuli' : m.kind === 'paksha' ? 'Pakshavardhini' : m.kind; }
  function fDT(jd, mode) { const d = jdToDate(jd); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ', ' + fTjd(jd, mode); }
  // Builds the "why this Parana window" text + constraint table.
  //   sc = constraints that set the START (latest one wins), ec = constraints that set the END (earliest one wins)
  function explainWindow(ws, we, rawWe, sc, ec, nullWhy) {
    const SR = { sr: 'sunrise on the Parana day (Parana is never before sunrise)', hv: 'Hari Vasara (the first quarter of Dvadashi) ends then, and Parana is not allowed inside it', nak: 'the Mahadvadashi nakshatra ends then, and Parana waits for it to pass' };
    const ER = { dv: 'Dvadashi ends then, and Parana must be completed within Dvadashi', third: 'one-third of the daylight is over then (the Vaishnava limit)', tr: 'Trayodashi ends then (the fast was on Dvadashi, so Parana is in Trayodashi)',
      pratah: 'Pratahkal (the first fifth of the day) ends then', madh: 'Madhyahna (the first three-fifths of the day) ends then', ss: 'sunset', nak: 'the nakshatra ends then (for Vijaya and Jayanti, Parana is taken before it ends)' };
    const sB = sc.find(c => c.t === ws), eB = we === null ? null : ec.find(c => c.t === we);
    let s = 'Opens ' + fTjd(ws, 'up') + ': ' + (sB ? SR[sB.k] : 'the earliest allowed time') + '. ';
    if (we === null) {
      const cap = (rawWe !== null && rawWe !== undefined) ? ec.find(c => c.t === rawWe) : null;
      s += nullWhy ? nullWhy : cap ? 'The usual limit (' + cap.l.toLowerCase() + ', ' + fDT(cap.t, 'down') + ') is already behind this, so there is no closing time. Break the fast any time after it opens.' : 'No closing limit falls later in the day.';
    } else s += 'Closes ' + fTjd(we, 'down') + ': ' + (eB ? ER[eB.k] : 'the limit for this type') + '.';
    const rows = [];
    sc.forEach(c => rows.push([c.l, fDT(c.t, 'up'), c.t === ws ? 'Window opens here' : (c.t <= ws ? 'Already over, so no delay' : 'Not applied for this type')]));
    ec.forEach(c => rows.push([c.l, fDT(c.t, 'down'), (we !== null && c.t === we) ? 'Window closes here' : (c.t <= ws ? 'Over before the window opens' : 'Later, so not the limit')]));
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
      if (d.nk === m[0] && dn.nk === m[0] && (!m[2] || d.Ts === d.T)) return { name: m[1], nak: NAKSHATRA[m[0]] };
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
        if (ev.shukla) { const nm = nakTest(D[i], D[i + 1]); if (nm) r = { kind: 'maha', name: nm.name, nak: nm.nak }; }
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
        notes.push('Dashami-viddha: ' + d + ' is NOT kept. Arunodaya (96 min before sunrise) was ' + fTjd(dd.arun) + ' and the tithi then was still ' + tn(dd.A) + '. Ekadashi began only at ' + fTjd(ev.Es) + ', ' + ov + ' min after Arunodaya started (sunrise ' + fT(dd.srD) + ' already finds Ekadashi). ' +
          'Dashami touching the Arunodaya window is the dosha (Dashami-viddha). Hari Bhakti Vilasa requires Ekadashi to be running already at Arunodaya, so this Ekadashi is not observed and the fast moves to Dvadashi.');
      } else if (s.why === 'unmilani') {
        notes.push('Unmilani: ' + d + ' is skipped. Ekadashi is at sunrise here (' + fT(dd.srD) + ') and still at the next sunrise (' + fT(D[s.i + 1].srD) + '). It runs ' + fDShort(ev.Es) + ' to ' + fDShort(ev.Ee) + ', longer than one sunrise-to-sunrise day, so Vaishnavas fast on the 2nd day.');
      } else {
        notes.push(d + ' is skipped: the next day, ' + fD(D[s.i + 1].date) + ', is a ' + mdLabel(md[s.i + 1]) + ' Mahadvadashi (reason below). When a Mahadvadashi follows, it replaces the Ekadashi fast.');
      }
    });
    {
      const dF = D[fast], dN = D[fast + 1], dP = D[fast - 1];
      if (kind === 'unmilani' || kind === 'unmilani-trisparsha') notes.push('Unmilani Mahadvadashi: Ekadashi is at sunrise on ' + fD(dP.date) + ' (' + fT(dP.srD) + ', Arunodaya tithi ' + tn(dP.A) + ') and again on ' + fD(dF.date) + ' (' + fT(dF.srD) + '). It runs ' + fDShort(ev.Es) + ' to ' + fDShort(ev.Ee) + '. Fast on the 2nd day.');
      if (kind === 'trisparsha' || kind === 'unmilani-trisparsha') notes.push('Trisparsha Mahadvadashi: the sunrise-to-sunrise day from ' + fT(dF.srD) + ' on ' + dF.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ' (tithi ' + tn(dF.T) + ') to ' + fT(dN.srD) + ' on ' + dN.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ' (tithi ' + tn(dN.T) + ') holds Ekadashi (ends ' + fDShort(ev.Ee) + '), all of Dvadashi (' + fDShort(ev.Ee) + ' to ' + fDShort(ev.De) + ') and the start of Trayodashi. Three tithis touch one day.');
      if (kind === 'vyanjuli') notes.push('Vyanjuli Mahadvadashi: Dvadashi is at sunrise on ' + fD(dF.date) + ' (' + fT(dF.srD) + ') and again on ' + fD(dN.date) + ' (' + fT(dN.srD) + '); it runs ' + fDShort(ev.Ee) + ' to ' + fDShort(ev.De) + '. The day before, Ekadashi was already running at Arunodaya (' + tn(dP.A) + ') and at sunrise (' + tn(dP.T) + '), so that Ekadashi is clean but Dvadashi is the day to fast.');
      if (kind === 'paksha' && pvData) notes.push('Pakshavardhini Mahadvadashi: the coming ' + tn(ev.shukla ? 14 : 29) + ' runs ' + fDShort(pvData.Ps) + ' to ' + fDShort(pvData.Pe) + ' and covers two sunrises (' + pvData.srs.map(x => fT(x) + ' on ' + x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })).join(' and ') + '), so the paksha gains a day. Fast on Dvadashi (' + fD(dF.date) + ', sunrise ' + fT(dF.srD) + ') instead of Ekadashi.');
      if (kind === 'maha') {
        const ne = nakEnd(dF.sr);
        notes.push(mdinfo.name + ' Mahadvadashi: Shukla Dvadashi is at sunrise on ' + fD(dF.date) + ' (' + fT(dF.srD) + ') with the Moon in ' + mdinfo.nak + ', and the Moon is still in ' + mdinfo.nak + ' at the next sunrise (' + fT(dN.srD) + '). ' + mdinfo.nak + ' ends ' + fDShort(ne) + '.' +
          (mdinfo.name === 'Vijaya' ? '' : ' Dvadashi is also still current at sunset (' + tn(dF.Ts) + ').') + ' This fast replaces the Ekadashi fast.');
      }
      if (kind === 'viddha' && skipped.length === 0) {
        const dY = dP;  // the day whose sunrise/Arunodaya was still Dashami
        notes.push('Dashami-viddha: Ekadashi runs only ' + fDShort(ev.Es) + ' to ' + fDShort(ev.Ee) + ', so it never touches a sunrise. On ' + fD(dY.date) + ' Arunodaya (' + fTjd(dY.arun) + ') and sunrise (' + fT(dY.srD) + ') both still find ' + tn(dY.A) + '. ' +
          'Ekadashi that begins after Arunodaya is Dashami-viddha, so it cannot be kept (Hari Bhakti Vilasa) and the fast moves to Dvadashi.');
      }
      if (kind === 'viddha') notes.push('Dvadashi fast: because Ekadashi was Dashami-viddha (above), the fast is on Dvadashi, ' + fD(dF.date) + ' (sunrise ' + fT(dF.srD) + ', tithi at sunrise ' + tn(dF.T) + ').');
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
      else { ws = Ne; we = null; nullWhy = mdinfo.nak + ' ends after the one-third-of-daylight mark, so that limit is waived: break the fast any time after ' + mdinfo.nak + ' ends.'; }
      notes.push(J1 ? 'For ' + mdinfo.name + ' Mahadvadashi, Parana is taken before ' + mdinfo.nak + ' ends.' : 'For ' + mdinfo.name + ' Mahadvadashi, Parana waits until ' + mdinfo.nak + ' has ended (if that falls inside the window).');
    } else if (TF === ek && TP === tr) { ws = dp.sr; we = third; }                                   // Trisprsa
    else if (TF === ek && D[F - 1].T === ek) { ws = dp.sr; we = Math.min(ev.De, third); }               // Unmilani
    else if (TF === ek) { ws = Math.max(dp.sr, hvEnd); we = Math.min(ev.De, third); }                  // Normal
    else if (TF === dv && TP === dv) { ws = dp.sr; we = Math.min(ev.De, third); }                      // Vyanjuli
    else if (TF === dv) { trE = trEnd(); ws = dp.sr; we = Math.min(trE, third); }                       // Viddha
    else { ws = Math.max(dp.sr, hvEnd); we = Math.min(ev.De, third); }
    const rawWe = we;
    if (we !== null && we <= ws) { we = null; }
    const win = { start: ws, end: we, kind: 'gcal', note: 'Vaishnava (GCAL / ISKCON) window: from sunrise or the end of Hari Vasara until Dvadashi ends or one-third of daylight, whichever is first.' };
    if (we === null) win.note = 'Break the fast after this time (Dvadashi window ends later in the day).';
    const sc = [{ t: dp.sr, l: 'Sunrise on Parana day', k: 'sr' }, { t: hvEnd, l: 'Hari Vasara ends', k: 'hv' }];
    const ec = [{ t: ev.De, l: 'Dvadashi ends', k: 'dv' }, { t: third, l: 'One-third of daylight ends', k: 'third' }];
    if (trE !== null) ec.push({ t: trE, l: 'Trayodashi ends', k: 'tr' });
    if (Ne !== null) (ws === Ne ? sc : ec).push({ t: Ne, l: mdinfo.nak + ' nakshatra ends', k: 'nak' });
    return { fast, kind, mdinfo, notes, win, hvEnd, pratEnd: third, winWhy: explainWindow(ws, we, rawWe, sc, ec, nullWhy) };
  }

  function analyseSmarta(ev, days) {
    const D = days, notes = [];
    const idx = []; D.forEach((d, i) => { if (d.sr >= ev.Es && d.sr < ev.Ee) idx.push(i); });
    let fast, kind = 'normal';
    if (idx.length === 0) { let i1 = 0; D.forEach((d, i) => { if (d.sr <= ev.Es) i1 = i; }); fast = i1; notes.push('Ekadashi starts after one sunrise and ends before the next; it is observed on the day it falls.'); }
    else { fast = idx[0]; if (idx.length > 1) { kind = 'two'; notes.push('Ekadashi touches two sunrises. The Smarta fast is on the 1st day (Vaishnavas fast on the 2nd).'); } }
    const P = fast + 1, dp = D[P];
    const hvEnd = ev.Ee + (ev.De - ev.Ee) / 4, dayLen = dp.ss - dp.sr, pratEnd = dp.sr + dayLen / 5, madhEnd = dp.sr + dayLen * 3 / 5;
    let ws, we, wk = 'pratah';
    if (ev.De <= dp.sr) { ws = dp.sr; we = pratEnd; notes.push('Dvadashi ends before sunrise, so break the fast after sunrise (Trayodashi).'); }
    else {
      ws = Math.max(dp.sr, hvEnd); we = Math.min(ev.De, pratEnd);
      if (we <= ws) {
        wk = 'madhyahna'; we = Math.min(ev.De, madhEnd);
        notes.push('Hari Vasara ends after Pratahkal. This is the earliest permitted time; Madhyahna parana is accepted only when unavoidable.');
        if (we <= ws) { wk = 'late'; we = Math.min(ev.De, dp.ss); notes.push('Dvadashi begins late on this day, so parana falls in the afternoon.'); }
      }
    }
    const note = wk === 'pratah' ? 'Smarta window: Pratahkal (first fifth of the day), outside Hari Vasara.' : 'Madhyahna / afternoon window, used only because Hari Vasara ends late.';
    const rawWe = we;
    if (we <= ws) we = null;
    const sc = [{ t: dp.sr, l: 'Sunrise on Parana day', k: 'sr' }, { t: hvEnd, l: 'Hari Vasara ends', k: 'hv' }];
    const ec = [{ t: ev.De, l: 'Dvadashi ends', k: 'dv' }, { t: pratEnd, l: 'Pratahkal ends (first fifth of daylight)', k: 'pratah' }];
    if (wk !== 'pratah') ec.push({ t: madhEnd, l: 'Madhyahna ends (first three-fifths of daylight)', k: 'madh' });
    if (wk === 'late') ec.push({ t: dp.ss, l: 'Sunset', k: 'ss' });
    return { fast, kind, mdinfo: null, notes, win: { start: ws, end: we, kind: wk, note }, hvEnd, pratEnd, winWhy: explainWindow(ws, we, rawWe, sc, ec, '') };
  }

  function borderline(ev, days) {
    const out = [], m = j => Math.abs(j) * 1440;
    days.forEach(d => {
      if (d.T === (ev.shukla ? 10 : 25)) { const x = m(ev.Es - d.arun); if (x < 6) out.push('Ekadashi begins within ' + Math.max(1, Math.round(x)) + ' min of Arunodaya on ' + fD(d.date) + ', so this call is borderline. Please confirm with your panchang.'); }
    });
    days.forEach(d => { const a = m(ev.Ee - d.sr), b = m(ev.Es - d.sr); if (a < 6 || b < 6) out.push('A tithi change falls within 6 minutes of sunrise on ' + fD(d.date) + '. Please confirm with your panchang.'); });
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
  const fT = (d) => up(d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }));
  const fTjd = (jd, mode) => {
    let ms = (jd - 2440587.5) * 86400000;
    ms = mode === 'up' ? Math.ceil(ms / 60000) * 60000 : mode === 'down' ? Math.floor(ms / 60000) * 60000 : Math.round(ms / 60000) * 60000;
    return fT(new Date(ms));
  };
  function fD(d) { return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function fDShort(jd) { const d = jdToDate(jd); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ', ' + fT(d); }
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
    return w.end === null ? 'After ' + fTjd(w.start, 'up') : fTjd(w.start, 'up') + ' – ' + fTjd(w.end, 'down');
  }
  function relText(r, now) {
    const d = dayDiff(now, r.fastDay.date);
    const pd = dayDiff(now, r.paranaDay.date);
    if (d === 0) return 'Fasting today';
    if (d === 1) return 'Tomorrow';
    if (d > 1) return 'In ' + d + ' days';
    if (d === -1 && +now < +r.win.end * 0 + (r.win.end - 2440587.5) * 86400000) return 'Parana ' + (pd === 0 ? 'today' : 'was yesterday');
    return '';
  }
  function cardHTML(r, now, L, isNext) {
    const ev = r.ev, nm = r.names;
    const past = dayDiff(now, r.paranaDay.date) < 0;
    const sub = (L === 'hi' ? nm.hi : nm.bn) + ' · ' + (ev.shukla ? 'Shukla' : 'Krishna') + ' · ' + (ev.adhika ? 'Adhika ' : '') + MONTHS[ev.month];
    let badges = '<span class="ek-b ' + (ev.shukla ? 's' : '') + '">' + (ev.shukla ? 'Shukla' : 'Krishna') + '</span>';
    const KB = { maha: (r.md ? r.md.name : '') + ' Mahadvadashi', vyanjuli: 'Vyanjuli Mahadvadashi', paksha: 'Pakshavardhini Mahadvadashi', unmilani: 'Unmilani Mahadvadashi',
      trisparsha: 'Trisparsha Mahadvadashi', 'unmilani-trisparsha': 'Unmilani-Trisparsha', viddha: 'Dashami-viddha: fast on Dvadashi', two: 'Ekadashi on two days' };
    if (KB[r.kind]) badges += '<span class="ek-b ' + (r.kind === 'viddha' ? 'w' : 'm') + '">' + KB[r.kind] + '</span>';
    const rel = relText(r, now);
    const wn = r.win.note;
    const tbl = [
      ['Ekadashi tithi', fDShort(r.ev.Es) + ' → ' + fDShort(r.ev.Ee)],
      ['Dvadashi tithi', fDShort(r.ev.Ee) + ' → ' + fDShort(r.ev.De)],
      ['Hari Vasara ends', fDShort(r.hvEnd)],
      ['Fast day sunrise', fT(r.fastDay.srD) + ' (Arunodaya ' + fT(new Date(+r.fastDay.srD - 96 * 60000)) + ')'],
      ['Parana day sunrise / sunset', fT(r.paranaDay.srD) + ' / ' + fT(r.paranaDay.ssD)],
      [r.trad === 'smarta' ? 'Pratahkal ends' : 'One-third of daylight ends', fTjd(r.pratEnd, 'down')]
    ].map(x => '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td></tr>').join('');
    const notes = r.notes.map(n => '<div class="ek-note">' + n + '</div>').join('');
    const isMDk = ['maha', 'vyanjuli', 'paksha', 'unmilani', 'trisparsha', 'unmilani-trisparsha'].indexOf(r.kind) >= 0, isVid = r.kind === 'viddha';
    const special = isMDk || isVid;
    // Day-by-day evidence: tithi at Arunodaya and at sunrise for each day around the fast
    let drows = '';
    for (let i = Math.max(0, r.fast - 2); i <= r.P; i++) {
      const d = r.days[i];
      const mark = i === r.fast ? ' 🌅' : i === r.P ? ' 🍚' : '';
      drows += '<tr' + (i === r.fast ? ' class="ek-hl"' : '') + '><td>' + d.date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + mark + '</td><td>' + fTjd(d.arun) + '<br>' + tn(d.A) + '</td><td>' + fT(d.srD) + '<br>' + tn(d.T) + (r.kind === 'maha' ? ' · ' + NAKSHATRA[d.nk] : '') + '</td></tr>';
    }
    const dtbl = '<table class="ek-dtbl"><tr><th>Day</th><th>Arunodaya (−96 min)</th><th>Sunrise' + (r.kind === 'maha' ? ' · nakshatra' : '') + '</th></tr>' + drows + '</table><div class="ek-legend">🌅 fast day · 🍚 Parana day. Tithi shown is the one running at that moment.</div>';
    const whyBlock = special
      ? '<details class="ek-more ek-why" open><summary>' + (isVid ? 'Why Dashami-viddha? (Ekadashi skipped, fast on Dvadashi)' : 'Why is this a Mahadvadashi?') + '</summary>' + notes + dtbl + '</details>'
      : '';
    const ww = r.winWhy || { summary: wn, rows: [] };
    const wtbl = ww.rows.map(x => '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td><td>' + x[2] + '</td></tr>').join('');
    const winBlock = '<details class="ek-more"><summary>Why this Parana window?</summary><table class="ek-tbl ek-wtbl">' + wtbl + '</table><div class="ek-legend">' + wn + '</div></details>';
    return '<div class="ek-card' + (isNext ? ' ek-next' : '') + (past ? ' ek-past' : '') + '">' +
      '<div class="ek-top"><div><div class="ek-name">' + (ev.adhika ? 'Adhika ' : '') + nm.en + ' Ekadashi</div><div class="ek-sub">' + sub + '</div></div><div class="ek-badges">' + badges + '</div></div>' +
      '<div class="ek-row ek-fast"><span class="ek-ic">🌅</span><div><div class="ek-lbl">' + (['maha','vyanjuli','paksha','unmilani','trisparsha','unmilani-trisparsha'].indexOf(r.kind) >= 0 ? 'Fast (Mahadvadashi)' : r.kind === 'viddha' ? 'Fast (Dvadashi)' : 'Fast (upavasa)') + '</div><div class="ek-val">' + fD(r.fastDay.date) + '</div>' + (rel ? '<div class="ek-rel">' + rel + '</div>' : '') + '</div></div>' +
      '<div class="ek-row ek-paran"><span class="ek-ic">🍚</span><div><div class="ek-lbl">Parana · ' + fD(r.paranaDay.date) + '</div><div class="ek-val">' + paranaLabel(r) + '</div><div class="ek-wnote">' + ww.summary + '</div></div></div>' +
      whyBlock + winBlock +
      '<details class="ek-more"><summary>Tithi and timing details</summary><table class="ek-tbl">' + tbl + '</table>' + (special ? '' : notes + dtbl) + '</details>' +
      '</div>';
  }

  function build() {
    const c = coords(), now = new Date(), L = lang();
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
      '<div class="ek-hint">' + (S.trad === 'vaishnava'
        ? 'Vaishnava: follows the Gaurabda Calendar (Hari Bhakti Vilasa) rules used by ISKCON: Arunodaya test, Mahadvadashis, Hari Vasara.'
        : 'Smarta (simplified): the day on which Ekadashi is present at sunrise, parana in Pratahkal. Dharma Sindhu refinements are not applied.') + '</div>' +
      cards +
      '<div class="ek-foot">Computed with Lahiri-sidereal Sun and Moon positions for your location; times are in this device’s time zone. Traditions and local panchangs can differ by a day, so please confirm with your guru or sampraday calendar.</div>';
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
    run: function (lat, lng, from, to, trad) {
      return genEvents(dateToJD(from), dateToJD(to)).map(ev => analyse(ev, lat, lng, trad || 'vaishnava'));
    }
  };
})();
