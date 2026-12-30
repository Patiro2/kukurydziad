// Kukurydziad: wygląd, animacja i rozum. Zasady: ../SPOILERY.md („Zasady Dziada”).
import * as THREE from './three.module.min.js';
import { bryla, szkielet, material, kapelusz, KOL, ZERO } from './strach_model.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), { sin, cos, PI, abs, max, min, hypot, random, atan2 } = Math, kat = a => atan2(sin(a), cos(a));

export const POZY = {
  pal: { tx: .12, gx: .5, gz: .3, lz: 1.5, pz: 1.5, le: 0, pe: 0, lh: .1, ph: .1 },
  stoi: { tx: .3, gx: -.12, gz: .06, lx: -.1, px: -.12, le: -.2, pe: -.25, nl: -.12, kl: .22, np: -.05, kp: .12 },
  weszy: { tx: .72, gx: -.5, gz: .15, lx: -.55, px: -.25, le: -.75, pe: -.4, lz: .25, lh: -.3, sz: .12, nl: -.45, kl: .7, np: -.15, kp: .5 },
  zaglada: { tx: .8, gx: -.72, gz: .42, lx: -.72, px: -.68, le: -.12, pe: -.15, lz: .16, pz: .16, sz: .2, nl: -.72, kl: 1.3, np: -.35, kp: .95 }, // ręce wiszą, żeby nie przebiły ściany; twarz na ok. 1,65 m, 0,5 m przed punktem
  siega: { tx: .62, gx: -.5, gz: -.2, px: -2.1, pe: -.08, ph: .15, lx: -.4, le: -.7, sz: .3, nl: -.4, kl: .6, np: -.1, kp: .3 },
  bieg: { tx: .62, gx: -.5, lx: -1.75, px: -1.95, le: -.35, pe: -.25, lz: .22, pz: .22, sz: .35, nl: -.2, kl: .35, np: -.2, kp: .35 },
  atak: { tx: .55, gx: -.45, gz: .18, lx: -2.0, px: -2.1, le: -.5, pe: -.45, lz: .5, pz: .5, lh: .35, ph: .35, sz: .62 },
};

function model() {
  const m = material({ bumpScale: 2.2 }), s = szkielet({ uda: .62, golen: .62, tulow: .66, ramie: .58, przed: .6, bark: .2, biodro: .11 }); s.m = m;
  const daj = (g, b) => g.add(b.siatka(m));
  { // tułów: wiązka łodyg i rozchylony płaszcz
    const b = bryla(1), r = b.r;
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; b.rura([V(sin(a) * .05, -.1, cos(a) * .04), V(sin(a) * .1, .3, cos(a) * .07), V(sin(a) * .04, .72, cos(a) * .035)], .022, .016, i % 2 ? KOL.lodyga : KOL.lisc2, 5); }
    b.pow((u, v, q) => { const a = .32 + u * (2 * PI - .64), R = .165 + .045 * sin(v * 2.6) + .013 * sin(a * 9 + v * 5) - max(0, v - .82) * .55; q.set(sin(a) * R * 1.12, -.06 + v * .72, cos(a) * R * .8 - .05 * sin(v * PI)); }, 34, 12, KOL.plaszcz, 4, 2);
    b.pow((u, v, q) => { const a = .5 + u * (2 * PI - 1), R = .085 + v * .05; q.set(sin(a) * R * 1.1, .62 + v * .13 + .012 * sin(a * 6), cos(a) * R - .02); }, 22, 3, '#4a3f34', 3, 1);
    for (let i = 0; i < 30; i++) { const a = (r() - .5) * 3.4, y = r() * .7; b.lisc(V(sin(a) * .13, y, cos(a) * .1), V(sin(a) * .7, -.3 + r() * .5, cos(a)), .1 + r() * .16, .028, .07, i % 3 ? KOL.lisc : KOL.lisc2, 4); }
    for (const z of [1, -1]) b.kula(V(z * .19, .6, -.01), .085, .07, .08, KOL.plaszcz);
    daj(s.tulow, b);
  }
  s.pola = [1, -1].map((z, k) => { // dwie poły płaszcza, każda idzie za swoją nogą
    const b = bryla(5 + k), r = b.r, g = new THREE.Group(); s.biodra.add(g);
    b.pow((u, v, q) => { const a = z * (.25 + u * (PI - .1)), R = .19 + v * .13 + .02 * sin(a * 8 + v * 3) * (.4 + v), dol = v > .99 ? (sin(a * 13) + sin(a * 29)) * .05 : 0; q.set(sin(a) * R, .06 - v * .92 + dol, cos(a) * R * .85 - .02); }, 22, 9, KOL.plaszcz, 3, 3);
    for (let i = 0; i < 9; i++) { const a = z * (.3 + r() * 2.7); b.lisc(V(sin(a) * .28, -.75, cos(a) * .24), V(sin(a) * .3, -1, cos(a) * .3), .2 + r() * .2, .03, .02, KOL.lisc2, 4); }
    daj(g, b); return g;
  });
  for (const [n, z] of [['L', 1], ['P', -1]]) {
    let b = bryla(10 + z), r = b.r; b.rura([V(0, .03, 0), V(z * .012, -.3, 0), V(0, -.6, 0)], (t, a) => .062 + .01 * t + .009 * sin(a * 5 + t * 11), 0, KOL.plaszcz, 10, 7, 2); daj(s['ramie' + n], b);
    b = bryla(20 + z); r = b.r; b.rura([V(0, .02, 0), V(0, -.2, .01), V(0, -.42, 0)], (t, a) => .068 + .02 * t + .01 * sin(a * 5 + t * 9) + (t > .99 ? .012 * sin(a * 9) : 0), 0, KOL.plaszcz, 11, 6, 2);
    for (let i = 0; i < 4; i++) { const a = i * 1.57; b.rura([V(cos(a) * .016, -.3, sin(a) * .016), V(cos(a) * .02, -.48, sin(a) * .02), V(cos(a) * .012, -.61, sin(a) * .012)], .015, .013, i % 2 ? KOL.lodyga : KOL.lisc2, 6); }
    for (let i = 0; i < 9; i++) { const a = r() * 6.28; b.lisc(V(sin(a) * .04, -.4, cos(a) * .04), V(sin(a) * .5, -1, cos(a) * .5), .12 + r() * .14, .022, .02, KOL.lisc, 4); } daj(s['przed' + n], b);
    b = bryla(30 + z); b.kula(V(0, -.035, 0), .03, .06, .042, KOL.lodyga);
    for (let i = 0; i < 5; i++) { const kc = i === 4, t = kc ? .05 : (i - 1.5) * .026, dl = kc ? .17 : [.25, .3, .29, .23][i], w = kc ? -.05 : 0; // palce z łodyg, kolanka grubsze
      b.rura([V(w * z, -.05, t), V((w * 1.6 - .012) * z, -.05 - dl * .42, t * 1.5 + .012), V((w * 1.7 - .028) * z, -.05 - dl * .75, t * 1.7 + .03), V((w * 1.2 - .06) * z, -.05 - dl, t * 1.6 + .035)], q => (.0115 + .0045 * abs(cos(q * PI * 3)) ** 8) * (1 - q ** 4 * .85), 0, i % 2 ? KOL.lodyga : '#8d7a48', 7, 12); } daj(s['dlon' + n], b);
    b = bryla(34 + z); r = b.r; for (let i = 0; i < 4; i++) { const a = i * 1.57; b.rura([V(cos(a) * .03, .05, sin(a) * .03), V(cos(a) * .035, -.3, sin(a) * .035), V(cos(a) * .022, -.63, sin(a) * .022)], .024, .02, i % 2 ? '#57482a' : '#463a22', 6); } daj(s['udo' + n], b);
    b = bryla(36 + z); r = b.r; for (let i = 0; i < 4; i++) { const a = i * 1.57; b.rura([V(cos(a) * .022, 0, sin(a) * .022), V(cos(a) * .03, -.3, sin(a) * .03), V(cos(a) * .02, -.6, sin(a) * .02)], .021, .018, i % 2 ? '#57482a' : '#463a22', 6); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; b.rura([V(sin(a) * .02, -.52, cos(a) * .02), V(sin(a) * .06, -.59, cos(a) * .07 + .02), V(sin(a) * .11, -.615, cos(a) * .15 + .04)], .011, .004, KOL.lodyga, 5); } daj(s['golen' + n], b); // stopy-korzenie
  }
  { // głowa: łupina kolby
    const b = bryla(50), r = b.r, ziarna = new THREE.Color('#6d5426');
    const g = { rx: .098, ry: .185, rz: .108, cy: .15, broda: .3, ex: .039, ey: .035, es: .023, esy: .021, eg: .05, brwi: .02, policzki: .024, nos: .034, nsz: .013, ny0: -.035, uw: .05, uh: .03, uy: -.088, ug: .05, usmiech: -.35, kol: '#94784a', ciemny: KOL.czern, prazki: .02, szum: .34, plama: (u, v, c) => { const k = .5 + .5 * sin(u * 71 + sin(v * 17)); c.lerp(ziarna, k * .75).multiplyScalar(.62 + .38 * sin(PI * v)); } };
    b.leb(g, 84, 72);
    const zab = (bb, x, y, d, dl) => bb.kula(V(x, y, .099 * Math.sqrt(1 - (x / .098) ** 2) - d), .0058, dl, .006, r() < .15 ? '#3a2410' : r() < .5 ? KOL.ziarno : '#9a7a3a', 7, 5);
    for (let i = -4; i <= 4; i++) zab(b, i * .0104 + (r() - .5) * .002, .087 - i * i * .0007 + (r() - .5) * .003, .012, .011 + r() * .004);
    for (let i = 0; i < 16; i++) { const a = (i / 15 - .5) * 5 + PI, x = sin(a), z = cos(a); b.lisc(V(x * .09, .31, z * .09), V(x * .5, -1, z * .5), .3 + r() * .16, .05, .02, i % 2 ? KOL.lisc2 : '#584a2b', 6); } // łupiny jak włosy
    for (const z of [1, -1]) for (let i = 0; i < 3; i++) b.rura([V(z * (.075 + i * .006), .27 - i * .03, .07 - i * .012), V(z * (.088 - i * .002), .15, .062 - i * .014), V(z * (.066 - i * .004), .02, .062 - i * .01)], t => .008 * sin(PI * (.1 + t * .85)), 0, i % 2 ? KOL.lisc2 : '#7d6636', 5, 8); // zwinięte brzegi łupiny
    for (let i = 0; i < 26; i++) { const z = i % 2 ? 1 : -1, x = z * (.008 + r() * .034); b.rura([V(x, .083 + r() * .006, .108), V(x * 1.7, .05, .12), V(x * 2, -.02 - r() * .06, .1)], .0016, .0006, KOL.wlos, 3, 5); } // wąsy z włosów kukurydzy
    kapelusz(b, .112, .27, .285, .17, KOL.kapelusz, .11); daj(s.glowa, b);
    const oko = new THREE.Mesh(new THREE.SphereGeometry(.0065, 10, 8), new THREE.MeshStandardMaterial({ color: '#1a0f04', roughness: .12, metalness: .3 })); for (const z of [1, -1]) { const o = oko.clone(); o.position.set(z * .039, .183, .058); s.glowa.add(o); }
    const j = bryla(51), q = j.r; s.szczeka = new THREE.Group(); s.szczeka.position.set(0, .1, .02); s.glowa.add(s.szczeka);
    j.pow((u, v, p) => { const a = (u - .5) * 2.5, R = .083 - .02 * v; p.set(sin(a) * R * .86, -.052 - v * .055, cos(a) * R + .004 - v * v * .02); }, 20, 6, '#6d5630', 2, 1, .4); // dolna warga i broda
    for (let i = -4; i <= 4; i++) j.kula(V(i * .0098, -.044 + i * i * .0005, .083 * Math.sqrt(1 - (i * .0098 / .08) ** 2) - .008), .0055, .011 + q() * .004, .0058, q() < .5 ? KOL.ziarno : '#7a5c28', 7, 5);
    for (let i = 0; i < 110; i++) { const a = (q() - .5) * 2.3, R = .07 + q() * .014, dl = .12 + q() * .24, x = sin(a) * R * .85, z = cos(a) * R; j.rura([V(x, -.065 - q() * .03, z), V(x * 1.05 + (q() - .5) * .03, -.07 - dl * .5, z + .012), V(x * .5 + (q() - .5) * .07, -.08 - dl, z - .02 + q() * .03)], .0021, .0007, q() < .35 ? '#7a4420' : KOL.wlos, 3, 5); }
    daj(s.szczeka, j);
  }
  return s;
}

export default function (ctx) {
  const s = model(), poz = s.obiekt.position, gp = V(0, 0, 0), t3 = V(0, 0, 0), tmp = {}, przerwa = () => [150, 90, 60, 40][D.poziom] * (.8 + random() * .4);
  let poza = 'stoi', faza = 0, szarp = 0, v = 0, d = 99, wizyta = 60, spokoj = 0, wech = 0, alarm = 0, cisza = false, ostrz = 0, pogon = 0, wolny = 0, ukrycie = 0, dopadl = 0, wscieky = false, atakT = 0, atakD = 0, poAtaku = 0, tkwi = 0, oddech = null, krokSz = 0, cel = null, trasa = null, trasaT = 0, wezwany = false;
  const G = () => ctx.gracz || {}, W = () => ctx.swiat || {}, ile = p => typeof p === 'number' ? p : p?.length?.() || 0, los = (a, b) => a + random() * (b - a), graj = (n, o) => ctx.dzwiek?.graj?.(n, { poz: poz.clone().setY(1.6), ...o });
  const punkt = (a, b) => W().losowyPunkt?.(gp.x, gp.z, a, b) || (() => { const k = random() * 6.28, r = los(a, b); return { x: gp.x + sin(k) * r, z: gp.z + cos(k) * r }; })();
  /** Czy między punktami nie ma gęstego łanu. ponytail: próbka co 1 m, ścian nie widzi; w stodole i tak rządzi fabuła. */
  function wolne(x, z, a, b) { const n = Math.ceil(hypot(a - x, b - z)); let g = 0; for (let i = 1; i < n; i++) if ((g += W().wLanie?.(x + (a - x) * i / n, z + (b - z) * i / n) || 0) > 2.5) return false; return true; }
  const naOczach = (x, z) => hypot(x - gp.x, z - gp.z) < 38 && (G().widzi?.(t3.set(x, 1.6, z), 50) ?? false) && wolne(x, z, gp.x, gp.z);
  function przestaw(a, b, mus) { if (!mus && s.obiekt.visible && naOczach(poz.x, poz.z)) return false; for (let i = 0; i < 12; i++) { const p = punkt(a, b); if (hypot(p.x - gp.x, p.z - gp.z) >= 14 && !naOczach(p.x, p.z)) { poz.set(p.x, 0, p.z); trasa = null; return true; } } return false; }
  function obroc(dt, x, z, k = 5) { const r = kat(atan2(x - poz.x, z - poz.z) - s.obiekt.rotation.y); s.obiekt.rotation.y += r * (1 - Math.exp(-dt * k)); }
  /** Krok w stronę celu: wprost, gdy droga wolna i blisko, inaczej trasą. Zwraca true na miejscu. */
  function idz(dt, x, z, pr) {
    const r = hypot(x - poz.x, z - poz.z); if (r < .6) { v = 0; return true; }
    trasaT -= dt; let nx = x, nz = z;
    if (!(r < 12 && wolne(poz.x, poz.z, x, z))) {
      if (!trasa || trasaT <= 0 && hypot(trasa.x - x, trasa.z - z) > 1.5) { trasa = { x, z, p: W().trasa?.(poz.x, poz.z, x, z) || [], i: 0 }; trasaT = .8; }
      while (trasa.i < trasa.p.length && hypot(trasa.p[trasa.i].x - poz.x, trasa.p[trasa.i].z - poz.z) < .9) trasa.i++;
      if (trasa.i < trasa.p.length) ({ x: nx, z: nz } = trasa.p[trasa.i]);
    }
    const l = hypot(nx - poz.x, nz - poz.z) || 1, w = (W().wLanie?.(poz.x, poz.z) || 0) > .5 ? .6 : 1; v = pr * w; const kr = min(v * dt, l), sx = poz.x, sz = poz.z;
    poz.x += (nx - poz.x) / l * kr; poz.z += (nz - poz.z) / l * kr; W().kolizja?.(poz, .35); obroc(dt, nx, nz, 7);
    tkwi = hypot(poz.x - sx, poz.z - sz) < kr * .3 ? tkwi + dt : max(0, tkwi - dt * 2); return false;
  }
  function stan(n) { D.stan = n; if (n === 'goni') { pogon = ukrycie = dopadl = 0; graj('dziad-warkot'); } trasa = null; tkwi = 0; }
  function odejdz() { spokoj = los(40, 70); wizyta = przerwa(); alarm = 0; wech = 0; wscieky = false; cel = punkt(26, 40); stan('krazy'); }
  function ustawCisze(b) { if (b === cisza) return; cisza = b; ctx.dzwiek?.cisza?.(b); ctx.zd.emit('swierszcze', { milkna: b }); }
  function lap() { if (ostrz < 3) return; D.atakPrzedKamera(1.4); ctx.zd.emit('zlapany', {}); }

  const D = {
    obiekt: s.obiekt, stan: 'pal', poz, poziom: 0, dystans: 99, szkielet: s,
    obudz() { s.obiekt.visible = true; wscieky = false; spokoj = 0; wizyta = przerwa() * .5; alarm = 0; atakT = poAtaku = 0; cel = null; stan('krazy'); przestaw(20, 40, true); },
    uspij() { D.znik(); },
    /** Od razu przychodzi sprawdzić, gdzie jest gracz (np. pierwsza lekcja). */
    wizyta() { if (D.stan !== 'krazy') D.obudz(); spokoj = 0; wizyta = 0; },
    postaw(x, z, ry = 0, p = 'stoi') { atakT = poAtaku = 0; poz.set(x, 0, z); s.obiekt.rotation.y = ry; poza = p; v = 0; s.obiekt.visible = true; s.m.blysk.value = 0; stan('scena'); ustawCisze(false); s.poza(POZY[p] || POZY.stoi); s.ustaw(9); },
    /** Zmiana pozy w scence, płynnie. */
    poza(p) { poza = p; },
    znik() { atakT = poAtaku = v = 0; s.obiekt.visible = false; s.m.blysk.value = 0; wscieky = false; stan('ukryty'); ustawCisze(false); },
    gon() { const blisko = s.obiekt.visible && D.stan !== 'pal' && hypot(poz.x - ctx.gracz.poz.x, poz.z - ctx.gracz.poz.z) < 25; gp.copy(ctx.gracz.poz); s.obiekt.visible = true; atakT = poAtaku = wolny = 0; if (!blisko) przestaw(14, 22, true); stan('goni'); wscieky = true; ostrz = 0; },
    tylkoTelefon(b) { s.warstwa(b ? 2 : 0); },
    atakPrzedKamera(sek = 1.4) { if (D.stan !== 'atak') { atakT = 0; stan('atak'); s.obiekt.visible = true; s.warstwa(0); s.poza(POZY.atak); s.ustaw(9); } atakD = sek; },
    krok,
  };

  function rozum(dt) {
    const g = G(), pr = ile(g.predkosc), wl = !!g.latarka?.wl, ruch = pr > .3, ukryty = !wl && (g.bezruch || 0) >= 1.5, halas = g.halas || 0, los_ = d < 3 || d < 32 && wolne(poz.x, poz.z, gp.x, gp.z), P = D.poziom;
    if (!cel && D.stan !== 'krazy') cel = { x: gp.x, z: gp.z };
    ustawCisze(d < (cisza ? 19 : 16)); ostrz = cisza || D.stan === 'goni' ? ostrz + dt : 0;
    if (D.stan === 'krazy') {
      spokoj -= dt; wizyta -= dt * (1 + (wl && d < 30 && los_ ? .8 : 0) + (d < 38 ? halas * 3 : 0));
      const blisko = spokoj > 0 ? 24 : [28, 24, 20, 18][P];
      if (wizyta <= 0 && spokoj <= 0) { if (d > 26) przestaw(19, 26); cel = { x: gp.x, z: gp.z }; return stan('slucha'); }
      if (d > 45) przestaw(blisko, 40);
      if (!cel || (d < blisko - 2 && hypot(cel.x - gp.x, cel.z - gp.z) < blisko) || tkwi > 3) { cel = punkt(blisko + 2, 40); trasa = null; tkwi = 0; }
      if (idz(dt, cel.x, cel.z, 1.7 * szarp)) { if ((wolny += dt) > 5) { cel = null; wolny = 0; } } poza = 'stoi';
      if (ukryty && d < 1.8) odsun(1.8);
      if (d > (spokoj > 0 ? 6 : 13)) { alarm = 0; return; }
    }
    if (D.stan !== 'goni') { // czujność: światło, ruch, hałas z bliska
      let c = 0; if (los_) { if (wl && d < 13 + P * 2) c += .65; if (ruch && d < (g.kuca ? 4 : 8) + P) c += g.kuca ? .3 : .6; } if (halas > .5 && d < 10 + P) c += .5; if (d < 3) c *= 1.7;
      alarm = max(0, min(1, alarm + (c ? c * dt : -.25 * dt))); if (alarm >= 1) { stan('goni'); wscieky = false; cel = { x: gp.x, z: gp.z }; return; }
    }
    if (D.stan === 'slucha') {
      if (!ukryty && (wl || ruch) && (los_ || halas > .3 && d < 30)) cel = { x: gp.x, z: gp.z };
      if (wech > 0) { wech -= dt; v = 0; poza = 'weszy'; obroc(dt, gp.x, gp.z, 2.5); if (ukryty && d < 1.8) odsun(1.8); if (wech <= 0) odejdz(); return; }
      poza = 'stoi'; const jest = d < 1.6 || idz(dt, cel.x, cel.z, 2.1 * szarp); if (ukryty && d < 1.8) odsun(1.8);
      if (jest || (ukryty && d < 2.3)) { wech = los(2, 4); graj('dziad-oddech', { glos: 1 }); } else if (tkwi > 4) odejdz();
    } else if (D.stan === 'goni') {
      poza = 'bieg'; pogon += dt; const widzi = los_ && (wl || ruch || d < 5); let pred = widzi || pogon < 1 ? 4.9 : 3.4; // stracił z oczu: zwalnia
      if (wscieky) { // ucieczka: trzyma się 5–12 m za biegnącym, dopada stojącego
        cel = { x: gp.x, z: gp.z }; wolny = pr < 1.5 ? wolny + dt : max(0, wolny - dt * 3); if (d > 24) przestaw(14, 18);
        pred = wolny > 3 ? 5.6 : min(7.5, max(0, (ruch ? pr : 0) + (d - 8.5) * .7)); if (wolny <= 3 && d < 5) pred = 0; if (tkwi > 2) { przestaw(14, 18); tkwi = 0; }
        if (pred < .2) { v = 0; obroc(dt, gp.x, gp.z); } else if (d > .9) idz(dt, cel.x, cel.z, pred); if (d < 1.1 && wolny > 3) lap(); return;
      }
      if (widzi || halas > .35 && d < 14) cel = { x: gp.x, z: gp.z };
      ukrycie = !wl && d > (los_ ? 8 : 5) && (g.bezruch || 0) > 0 ? ukrycie + dt : 0;
      if (pogon > 25 || tkwi > 4) return odejdz(); if (ukrycie >= 2) { alarm = 0; return stan('slucha'); }
      if (pogon < .7) { v = 0; obroc(dt, gp.x, gp.z); return; } // wyprostowuje się i patrzy, dopiero potem rusza
      if (d < 1.1) return ostrz >= 3 ? lap() : (v = 0); if (ostrz < 3 && d < 2) { v = 0; return obroc(dt, gp.x, gp.z); }
      if (idz(dt, cel.x, cel.z, pred) && !widzi) { alarm = 0; stan('slucha'); }
    }
  }
  function odsun(r) { const x = poz.x - gp.x, z = poz.z - gp.z, l = hypot(x, z) || 1; poz.x = gp.x + x / l * r; poz.z = gp.z + z / l * r; W().kolizja?.(poz, .35); }

  function krok(dt) {
    const t = ctx.czas; if (naPalu) { const ma = (ctx.stan.zdrapki?.length || 0) < 2; if (ma !== naPalu.visible && !G().widzi?.(naPalu.position, 50)) naPalu.visible = ma; } // znika tylko, gdy gracz nie patrzy
    if (ctx.gracz?.poz) gp.copy(ctx.gracz.poz); d = D.dystans = s.obiekt.visible ? hypot(poz.x - gp.x, poz.z - gp.z) : 99;
    if (poAtaku > 0 && (poAtaku -= dt) <= 0) wroc(); // gdyby nikt nie ogłosił odrodzenia
    if (!s.obiekt.visible) return;
    if (D.stan === 'atak') return atak(dt);
    // nierówny chód: raz za wolno, raz doskok
    szarp = max(.12, .75 + .55 * sin(t * 1.3) + .5 * sin(t * 2.9 + 1)) * (sin(t * .37) > .93 ? .1 : 1);
    if (['krazy', 'slucha', 'goni'].includes(D.stan)) rozum(dt); if (D.stan === 'atak' || !s.obiekt.visible) return;
    if (D.stan === 'krazy' && v < .1) poza = 'stoi';
    s.poza(POZY[poza] || POZY.stoi); s.ustaw(dt, D.stan === 'goni' ? 9 : 3.5); ruchy(dt, t); if ((W().wLanie?.(poz.x, poz.z) || 0) > .2) W().ugnij?.(poz.x, poz.z, 1.1, 1);
    const g = max(0, 1 - d / 16); if (!oddech && g > 0) oddech = ctx.dzwiek?.petla?.('dziad-oddech', { poz: poz.clone(), glos: 0 }); if (oddech) { oddech.glos?.(D.stan === 'scena' ? 0 : g * .8, .3); oddech.poz?.(t3.set(poz.x, 1.8, poz.z)); }
  }
  function ruchy(dt, t) {
    const a = Object.assign(tmp, s.a), bieg = min(1, max(0, (v - 2.4) / 2)), A = min(1, v / .8) * (.36 + .36 * bieg), f0 = faza;
    if (v > .05) faza += v * dt * 2 * PI / (4.96 * (.36 + .36 * bieg)); const S = sin(faza), C = cos(faza);
    a.nl -= A * S; a.np += A * S * .92; a.kl += A * 1.5 * max(0, C); a.kp += A * 1.35 * max(0, -C); a.tz += A * .22 * C; a.ty += A * .3 * S; a.gz -= A * .3 * C;
    if (bieg < .5) { a.lx += A * .8 * S; a.px -= A * .55 * S; } else { a.lx += .16 * sin(faza * 2); a.px += .2 * sin(faza * 2 + 1.3); a.le += .15 * S; }
    if (poza !== 'pal') { a.tx += .018 * sin(t * 1.5); a.gz += .05 * sin(t * .43) + (sin(t * .9) > .985 ? .22 : 0); a.lh += .06 * sin(t * 2.3); a.ph += .08 * sin(t * 1.9 + 2); }
    if (poza === 'weszy') { a.gy += .42 * sin(t * 1.7) + .05 * sin(t * 19) * (sin(t * 3.1) > 0 ? 1 : 0); a.gx += .035 * sin(t * 21) * (sin(t * 3.1) > 0 ? 1 : 0); a.sz += .06 * sin(t * 8); }
    s.nanies(a); s.pola[0].rotation.x = a.nl * .55 + .02; s.pola[1].rotation.x = a.np * .55 + .02;
    if (Math.floor(f0 / PI) !== Math.floor(faza / PI) && d < 28 && D.stan !== 'scena') { graj('dziad-krok', { glos: .5 + .5 * bieg, tempo: .9 + random() * .2 }); if ((W().wLanie?.(poz.x, poz.z) || 0) > .3) graj('lan-szelest', { glos: .7 }); }
  }
  /** Twarz tuż przed kamerą: rzut z 1,7 m na 0,35 m, drżenie, szczęka w dół. */
  function atak(dt) {
    atakT += dt; const p = min(1, atakT / .16), kam = ctx.kamera, dr = .012 * sin(atakT * 71); s.a.sz = .15 + .5 * p + .1 * sin(atakT * 55); s.a.gz = .18 + .13 * sin(atakT * 31); s.a.gx = -.45 + .06 * sin(atakT * 43);
    s.nanies(s.a); kam.updateWorldMatrix(true, false); const k = kam.getWorldDirection(t3), yaw = atan2(-k.x, -k.z), r = 1.7 - 1.36 * p, cx = kam.matrixWorld.elements[12] + k.x * r, cy = kam.matrixWorld.elements[13] + k.y * r, cz = kam.matrixWorld.elements[14] + k.z * r;
    s.obiekt.rotation.y = yaw; poz.set(0, 0, 0); s.obiekt.updateMatrixWorld(true); t3.set(0, .15, .06).applyMatrix4(s.glowa.matrixWorld); poz.set(cx - t3.x + dr, cy - t3.y + dr, cz - t3.z); s.m.blysk.value = .6 * p;
    if (atakT > atakD) { const w = wscieky; D.znik(); wscieky = w; poAtaku = 10; }
  }
  function wroc() { poAtaku = 0; if (wscieky) return D.gon(); D.obudz(); spokoj = los(40, 70); }
  ctx.zd.on('odrodzenie', () => { if (poAtaku > 0 || D.stan === 'atak') { const w = wscieky; D.znik(); wscieky = w; wroc(); } });

  // strach na palu na środku pola: ta sama postać w bezruchu, znika po drugiej zdrapce (nikt o tym nie mówi)
  let naPalu = null; s.poza(POZY.pal); s.ustaw(9);
  const pal = ctx.swiat?.rekwizyty?.pal;
  if (pal) { naPalu = s.obiekt.clone(); const mp = s.m.clone(); mp.fog = false; mp.color.set('#8a8078'); naPalu.position.set(pal.position.x, (pal.userData.poprzeczka || 6.15) - 1.76, pal.position.z + .15); naPalu.traverse(o => { if (o.isMesh) { o.castShadow = false; o.material = mp; } }); ctx.scena.add(naPalu); }
  D.naPalu = naPalu; s.obiekt.visible = false; ctx.scena.add(s.obiekt); return D;
}
