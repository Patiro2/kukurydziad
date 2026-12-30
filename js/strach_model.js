// Wspólne narzędzia postaci (geometria z kodu, materiał, szkielet) i strachy na wróble. Postać patrzy na +z, obrót = rotation.y.
import * as THREE from './three.module.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), { sin, cos, PI, abs, exp, sign, max, min } = Math;
export const los = z => () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const KOL = { lodyga: '#7d6a3c', lisc: '#a08a52', lisc2: '#6e5c33', plaszcz: '#5a4c3e', kapelusz: '#40362d', ziarno: '#b98a2e', wlos: '#4a2412', czern: '#050403', worek: '#8a7350', drewno: '#4a3b2a' };

function plotno(w, h, rys) { const c = document.createElement('canvas'); c.width = w; c.height = h; rys(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
const wlokno = kolor => { const t = plotno(128, 256, g => { const r = los(3); g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 900; i++) { const j = r() * 255 | 0; g.fillStyle = `rgba(${j},${j},${j},.28)`; g.fillRect(r() * 128, r() * 256 - 40, 1 + r() * 1.5, 20 + r() * 110); }
  for (let i = 0; i < 500; i++) { const j = r() * 120 | 0; g.fillStyle = `rgba(${j},${j},${j},.3)`; g.fillRect(r() * 128, r() * 256, 1 + r() * 3, 1 + r() * 2); } }); if (kolor) t.colorSpace = THREE.SRGBColorSpace; return t; };
const mapa = wlokno(true), wypukla = wlokno(false);
/** uBlysk: światło „z kamery” tylko dla tego materiału, do zbliżeń twarzy (bez dokładania lamp do sceny). */
export function material(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: mapa, bumpMap: wypukla, bumpScale: 1.2, roughness: .95, side: THREE.DoubleSide, ...o }); m.blysk = { value: 0 };
  m.onBeforeCompile = s => { s.uniforms.uBlysk = m.blysk; s.fragmentShader = 'uniform float uBlysk;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * uBlysk * max(dot(normal, normalize(vViewPosition)), 0.) / (dot(vViewPosition, vViewPosition) + .15);\n#include <opaque_fragment>'); };
  return m;
}
export const MAT = material();
export const matKrata = () => material({ map: Object.assign(plotno(128, 128, g => { g.fillStyle = '#b3201c'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(12,8,14,.62)'; g.fillRect(0, 0, 44, 128); g.fillRect(0, 0, 128, 44); g.fillStyle = 'rgba(235,215,190,.55)'; g.fillRect(84, 0, 4, 128); g.fillRect(0, 84, 128, 4); }), { colorSpace: THREE.SRGBColorSpace }) });

/** Zbiera kawałki w jedną geometrię. Wszystko jest powierzchnią f(u, v) → punkt. */
export function bryla(ziarno = 1) {
  const P = [], U = [], C = [], I = [], r = los(ziarno), p = V(0, 0, 0), k = new THREE.Color();
  const b = {
    r,
    pow(f, nu, nv, kol, ru = 1, rv = 1, szum = .22) {
      const o = P.length / 3; if (typeof kol !== 'function') k.set(kol);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { f(i / nu, j / nv, p); P.push(p.x, p.y, p.z); U.push(i / nu * ru, j / nv * rv); if (typeof kol === 'function') kol(i / nu, j / nv, k); const s = 1 + (r() - .5) * szum; C.push(k.r * s, k.g * s, k.b * s); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, c = a + nu + 1; I.push(a, a + 1, c, a + 1, c + 1, c); }
      return b;
    },
    /** Rura przez punkty; grubość od r0 do r1 albo funkcja t → r. */
    rura(pkt, r0, r1, kol, nu = 6, nv = max(2, pkt.length * 2 - 2), rv = 1) {
      const kr = pkt.length > 2 ? new THREE.CatmullRomCurve3(pkt) : new THREE.LineCurve3(...pkt), F = kr.computeFrenetFrames(nv), S = Array.from({ length: nv + 1 }, (_, j) => kr.getPointAt(j / nv)), g = typeof r0 === 'function' ? r0 : t => r0 + (r1 - r0) * t;
      return b.pow((u, v, q) => { const j = Math.round(v * nv), a = u * 2 * PI, R = g(v, a); q.copy(S[j]).addScaledVector(F.normals[j], cos(a) * R).addScaledVector(F.binormals[j], sin(a) * R); }, nu, nv, kol, 1, rv);
    },
    /** Liść kukurydzy: pasek zgięty w rynienkę, opadający. */
    lisc(p0, kier, dl, sz, opad, kol = KOL.lisc, nv = 6) {
      const d = kier.clone().normalize(), bok = V(d.z, 0, -d.x); if (bok.lengthSq() < .02) bok.set(1, 0, 0); bok.normalize(); const skr = (r() - .5) * 1.6, fala = r() * 6;
      return b.pow((u, v, q) => { const w = (u - .5) * sz * sin(PI * (.12 + .88 * v)) , a = skr * v; q.copy(p0).addScaledVector(d, dl * v); q.y -= opad * v * v - abs(u - .5) * sz * .35 - sin(v * 9 + fala) * .012; q.x += bok.x * w * cos(a) + sin(v * 7 + fala) * .01; q.z += bok.z * w * cos(a); q.y += w * sin(a); }, 2, nv, kol, .4, 1);
    },
    kula(s, rx, ry, rz, kol, nu = 10, nv = 7) { return b.pow((u, v, q) => { const a = u * 2 * PI, h = sin(PI * v); q.set(s.x + sin(a) * h * rx, s.y - cos(PI * v) * ry, s.z + cos(a) * h * rz); }, nu, nv, kol); },
    /** Głowa z wgłębieniami: oczy, policzki, usta, nos. Środek w (0, cy, 0). */
    leb(o, nu = 44, nv = 40) {
      const g2 = (a, c) => exp(-(a * a + c * c)), g4 = (a, c) => exp(-(a ** 4 + c ** 4)), cz = new THREE.Color(o.ciemny || KOL.czern), w = [];
      const maska = (x, y) => { const l = abs(x), ok = (o.g2oczy ? g2 : g4)((l - o.ex) / o.es, (y - o.ey) / (o.esy || o.es)), us = o.uw ? g4(x / o.uw, (y - o.uy + (o.usmiech || 0) * x * x / o.uw) / o.uh) : 0; return [ok, us]; };
      const f = (u, v, q) => { const t = u * 2 - 1, a = sign(t) * abs(t) ** 1.35 * PI, h = sin(PI * v) ** .8, y = -cos(PI * v) * o.ry; let x = sin(a) * h * o.rx, z = cos(a) * h * o.rz; if (y < 0) { const s = 1 + (o.broda || 0) * y / o.ry; x *= s; }
        w[0] = w[1] = 0; if (z > 0) { const [ok, us] = maska(x, y), l = abs(x); w[0] = ok; w[1] = us; z -= ok * o.eg + us * (o.ug || 0) + (o.policzki || 0) * g2((l - o.rx * .62) / (o.rx * .28), (y + o.ry * .25) / (o.ry * .25));
          z += (o.brwi || 0) * g2((l - o.ex) / (o.es * 1.3), (y - o.ey - o.es * 1.25) / (o.es * .5)); const n = (y - o.ny0) / (o.ey - o.ny0); if (n > -.15 && n < 1.1) z += o.nos * exp(-((x / (o.nsz * (1.3 - n * .6))) ** 2)) * min(1, (n + .15) * 6) * (1.05 - n * .75); }
        const pr = o.prazki ? o.prazki * sin(a * 26 + sin(y * 30) * .6) * h : 0; q.set(x * (1 + pr), y + o.cy, z * (1 + pr)); };
      return b.pow(f, nu, nv, (u, v, c) => { f(u, v, p.clone()); c.set(o.kol); if (o.plama) o.plama(u, v, c); c.lerp(cz, min(1, w[0] * (o.eciem ?? 1) + w[1] * (o.uciem ?? 1))); }, 2, 1, o.szum ?? .3);
    },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; },
    siatka(m = MAT) { const s = new THREE.Mesh(b.geo(), m); s.castShadow = s.receiveShadow = true; return s; },
  };
  return b;
}

/** Szkielet dwunożny. Kąty w radianach, cel w `c`, bieżące w `a`; stopy zawsze na podłodze (chyba że `siad`). */
export const ZERO = { tx: 0, ty: 0, tz: 0, gx: 0, gy: 0, gz: 0, lx: 0, lz: .08, le: -.1, lh: 0, px: 0, pz: .08, pe: -.1, ph: 0, nl: 0, kl: 0, np: 0, kp: 0, sz: 0, bio: 0 };
export function szkielet({ uda, golen, tulow, ramie, przed, bark, biodro, kolanoZ = 0 }) {
  const G = (o, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); o.add(g); return g; }, obiekt = new THREE.Group();
  const s = { obiekt, biodra: G(obiekt, 0, uda + golen), a: { ...ZERO }, c: { ...ZERO }, siad: null };
  s.tulow = G(s.biodra, 0, 0); s.glowa = G(s.tulow, 0, tulow);
  for (const [n, z] of [['L', 1], ['P', -1]]) { s['ramie' + n] = G(s.tulow, z * bark, tulow - .07); s['przed' + n] = G(s['ramie' + n], 0, -ramie); s['dlon' + n] = G(s['przed' + n], 0, -przed); s['udo' + n] = G(s.biodra, z * biodro, 0); s['golen' + n] = G(s['udo' + n], 0, -uda); }
  s.poza = p => Object.assign(s.c, ZERO, p);
  s.ustaw = (dt, k = 7) => { const { a, c } = s, w = 1 - exp(-dt * k); for (const n in a) a[n] += (c[n] - a[n]) * w; s.nanies(a); };
  s.nanies = a => {
    s.tulow.rotation.set(a.tx, a.ty, a.tz); s.glowa.rotation.set(a.gx, a.gy, a.gz, 'YXZ');
    s.ramieL.rotation.set(a.lx, 0, a.lz); s.ramieP.rotation.set(a.px, 0, -a.pz); s.przedL.rotation.x = a.le; s.przedP.rotation.x = a.pe; s.dlonL.rotation.x = a.lh; s.dlonP.rotation.x = a.ph;
    s.udoL.rotation.set(a.nl, 0, .03); s.udoP.rotation.set(a.np, 0, -.03); s.golenL.rotation.x = a.kl; s.golenP.rotation.x = a.kp; if (s.szczeka) s.szczeka.rotation.x = a.sz;
    s.biodra.position.y = s.siad ?? max(cos(a.nl) * uda + cos(a.nl + a.kl) * golen, cos(a.np) * uda + cos(a.np + a.kp) * golen) + a.bio;
  };
  s.warstwa = n => obiekt.traverse(o => o.layers.set(n));
  return s;
}

// ---------- strachy na wróble: ciało (jedna siatka) + głowa (jedna siatka) ----------
const pamiec = {};
function cialo(w, siedzi) {
  const b = bryla(40 + w), r = b.r, kol = ['#75624f', '#6f785f', '#8a5f45', '#5c6472'][w], y0 = siedzi ? .48 : .92, yr = y0 + .5, opad = [0, .5, .15, 1.1][w];
  if (!siedzi) b.rura([V(0, 0, -.06), V(0, 1.72, -.06)], .035, .028, KOL.drewno, 6, 3);
  b.rura([V(-.78, yr - (siedzi ? .02 : 0), -.05), V(.78, yr + .02, -.05)], .022, .02, KOL.drewno, 5, 3);
  b.pow((u, v, q) => { const a = u * 2 * PI, R = .155 + .035 * sin(PI * v) + .012 * sin(a * 7 + v * 4), g = 1 - .45 * max(0, v - .8) * 5; q.set(sin(a) * R * g, y0 - .1 + v * .68 + (v < .01 ? sin(a * 5) * .03 : 0), cos(a) * R * .72 * g); }, 22, 8, kol, 3, 2);
  for (const z of [1, -1]) {
    const lok = V(z * .5, yr - .04 - opad * .12, .02), dl = opad > 0 ? V(z * (.56 + .1 * (1 - opad)), yr - .12 - opad * .3, .06) : V(z * .74, yr - .02, 0);
    b.rura([V(z * .16, yr + .02, 0), lok, dl], (t, a) => .062 + .02 * t + .008 * sin(a * 5 + t * 9), 0, kol, 9, 6, 2);
    for (let i = 0; i < 9; i++) b.lisc(dl, V(z * (.5 - opad * .4) + (r() - .5) * .5, -.35 - opad + (r() - .5) * .6, (r() - .5) * .7), .13 + r() * .12, .022, .05, i % 2 ? KOL.lisc : KOL.lisc2, 3);
    const bi = V(z * .1, y0, 0), ko = siedzi ? V(z * .12, y0 + .02, .42) : V(z * .11, .5, .02), st = siedzi ? V(z * .12, .1, .46) : V(z * .12, .12, 0), sp = ['#50505c', '#5e4c3a', '#475054', '#6a5d4c'][w];
    b.rura([bi, ko, st], (t, a) => .082 - .012 * t + .007 * sin(a * 6 + t * 8), 0, sp, 9, 7, 2);
    for (let i = 0; i < 7; i++) b.lisc(st, V((r() - .5) * .8, -.5, (r() - .5) * .8), .12 + r() * .06, .02, .02, KOL.lisc, 3);
  }
  for (let i = 0; i < 12; i++) { const a = r() * 6.28; b.lisc(V(sin(a) * .09, y0 + .56, cos(a) * .07), V(sin(a), .1, cos(a)), .14 + r() * .1, .025, .12, KOL.lisc, 3); }
  return b.geo();
}
function glowaStracha(w, czapka) {
  const b = bryla(60 + w), r = b.r;
  b.leb({ rx: .125, ry: .155, rz: .125, cy: .17, ex: .046, ey: .03, es: [.02, .024, .017, .022][w], g2oczy: 1, eg: .016, nos: 0, nsz: .02, ny0: -.03, uw: [.055, .04, .065, .03][w], uh: .008, uy: -.06, ug: .007, usmiech: w % 2 ? .3 : -.25, kol: ['#8a7350', '#7b6a55', '#94805c', '#6f6350'][w], ciemny: '#080605', policzki: .008, szum: .2 }, 30, 26);
  for (let i = -3; i <= 3; i++) { const x = i * .015; b.rura([V(x, .125, .109 - x * x * 5), V(x + .003, .096, .112 - x * x * 5)], .0016, .0016, KOL.czern, 4, 1); } // szwy na ustach
  b.rura([V(-.07, .035, .02), V(0, .03, .085), V(.07, .035, .02), V(0, .035, -.075), V(-.07, .035, .02)], .009, .009, '#5b4a2c', 5, 14); // sznur
  for (let i = 0; i < 10; i++) { const a = r() * 6.28; b.lisc(V(sin(a) * .06, .03, cos(a) * .06), V(sin(a), -.6, cos(a)), .1 + r() * .06, .02, .03, KOL.lisc, 3); }
  if (czapka) { // bejsbolówka z liściem klonu
    b.pow((u, v, q) => { const a = u * 2 * PI, h = cos(v * PI / 2); q.set(sin(a) * .137 * h, .21 + sin(v * PI / 2) * .135, cos(a) * .137 * h); }, 20, 6, '#a81c1c', 1, 1, .08);
    b.pow((u, v, q) => { const a = (u - .5) * 2, R = .13 + v * .1; q.set(sin(a) * R * (1 - v * .15), .215 - v * .02 - abs(a) * .012, cos(a) * R); }, 12, 3, '#8a1515', 1, 1, .08);
    const L = [[0, 1], [.2, .62], [.42, .74], [.36, .3], [.6, .44], [.68, .28], [1, .22], [.8, .02], [.88, -.12], [.42, -.42], [.46, -.58], [.06, -.5], [.05, -1]], obr = [...L, ...L.slice(1).reverse().map(([x, y]) => [-x, y])], n = obr.length;
    b.pow((u, v, q) => { const [x, y] = obr[Math.round(u * n) % n], s = .036 * v, yy = .268 + y * s, xx = x * s, h = Math.sqrt(max(.05, 1 - ((yy - .21) / .135) ** 2)); q.set(xx, yy, Math.sqrt(max(0, (.137 * h) ** 2 - xx * xx)) + .003); }, n, 2, '#f2efe6', 1, 1, 0);
  } else if (w !== 2) kapelusz(b, .13, .23 + w * .02, .24, [.13, .1, 0, .16][w], ['#8a7148', '#54483f', '', '#6a6856'][w], .1);
  else for (let i = 0; i < 26; i++) { const a = r() * 6.28; b.lisc(V(sin(a) * .06, .3, cos(a) * .06 - .02), V(sin(a), .5, cos(a)), .2 + r() * .1, .03, .22, i % 2 ? KOL.lisc : KOL.lisc2, 5); }
  return b.geo();
}
export function kapelusz(b, r0, R, y, h, kol, fala = .12) {
  b.pow((u, v, q) => { const a = u * 2 * PI, s = r0 + (R - r0) * v; q.set(sin(a) * s, y - v * v * .035 + v * R * fala * (sin(a * 2 + .7) + .5 * sin(a * 5)), cos(a) * s * 1.05); }, 30, 4, kol, 4, 1);
  b.pow((u, v, q) => { const a = u * 2 * PI, s = v < .85 ? r0 * (1 - v * .22) : r0 * .8 * (1 - (v - .85) / .15); q.set(sin(a) * s, y + min(v, .85) / .85 * h - (v > .85 ? .02 * cos(a) : 0) + .012 * sin(a * 3), cos(a) * s); }, 20, 7, kol, 3, 1);
}
export function zrobStracha(scena, x, z, ry = 0, { poza = 'stoi', czapka = false, warstwa = 0, dziecko = false } = {}) {
  const w = Math.floor(los(Math.round(x * 71 + z * 131))() * 4), siedzi = poza === 'siedzi', K = `${w}${siedzi}`, H = `g${w}${czapka}`;
  const obiekt = new THREE.Group(), siatka = g => { const s = new THREE.Mesh(g, MAT); s.castShadow = s.receiveShadow = true; s.layers.set(warstwa); return s; }, glowa = siatka(pamiec[H] ??= glowaStracha(w, czapka));
  obiekt.add(siatka(pamiec[K] ??= cialo(w, siedzi)), glowa); glowa.position.y = siedzi ? 1.03 : 1.47; glowa.rotation.set(.22, 0, (w - 1.5) * .12, 'YXZ');
  if (dziecko) obiekt.scale.setScalar(.66); obiekt.position.set(x, 0, z); obiekt.rotation.y = ry; scena.add(obiekt); const p = V(0, 0, 0);
  return { obiekt, glowa, patrzNa(v) { obiekt.updateMatrixWorld(); obiekt.worldToLocal(p.copy(v)).sub(glowa.position); glowa.rotation.set(-Math.atan2(p.y - .17, Math.hypot(p.x, p.z)) * .8, Math.atan2(p.x, p.z), glowa.rotation.z); }, usun() { scena.remove(obiekt); } };
}
