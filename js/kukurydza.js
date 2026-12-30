// Łan: InstancedMesh w kawałkach 8 m, trzy stopnie szczegółu, wiatr i ugięcia w vertex shaderze (ten sam kod w cieniu).
import * as THREE from './three.module.min.js';
export const los = z => () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const KAW = 8, ZASIEG = 38, RZAD = .75, CO = .29, BLISKO = 12.5, SREDNIO = 21;

/** u: 0…0,25 liść zielonkawy, 0,25…0,5 suchy, 0,5…0,7 łodyga, 0,7…0,85 kolba, 0,85…1 wiecha */
function teksturaLiscia() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), r = los(5); c.width = 512; c.height = 512;
  const pas = (x0, w, kol, zylki, nerw) => {
    const g = x.createLinearGradient(0, 0, 0, 512); kol.forEach((k, i) => g.addColorStop(i / (kol.length - 1), k)); x.fillStyle = g; x.fillRect(x0, 0, w, 512);
    for (let i = 0; i < zylki; i++) { const j = r() < .5; x.fillStyle = `rgba(${j ? '235,220,160' : '40,34,12'},${.05 + r() * .16})`; x.fillRect(x0 + r() * w, r() * 300, .6 + r() * 1.6, 100 + r() * 400); }
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(70,42,16,${r() * .35})`; const bok = r() < .6; x.beginPath(); x.ellipse(x0 + (bok ? (r() < .5 ? 0 : w) : r() * w), r() * 512, 1 + r() * (bok ? 14 : 4), 4 + r() * 34, 0, 0, 7); x.save(); x.restore(); x.fill(); }
    if (nerw) { x.fillStyle = 'rgba(226,218,170,.75)'; x.fillRect(x0 + w / 2 - 3, 0, 6, 512); }
  };
  pas(256, 102, ['#9a8a4c', '#7d7f3a', '#8a7c40'], 70); pas(358, 77, ['#b9a468', '#c7b47a', '#8f7a45'], 90); pas(435, 77, ['#8d6f3c', '#a5854b'], 60);
  x.save(); x.beginPath(); x.rect(0, 0, 128, 512); x.clip(); pas(0, 128, ['#a08a4e', '#7e8038', '#5f6f2c', '#69742f'], 110, true); x.restore();       // v=0 (dół obrazu) to nasada
  x.save(); x.beginPath(); x.rect(128, 0, 128, 512); x.clip(); pas(128, 128, ['#8c6c3b', '#b0935a', '#bda56c', '#a99355'], 130, true); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/** st: 0 blisko, 1 średnio, 2 daleko */
function lodyga(ziarno, st) {
  const r = los(ziarno), P = [], U = [], I = [];
  const segL = [6, 4, 2][st], wp = st ? 2 : 3, krzyw = (r() - .5) * .12, os = y => [krzyw * y * y / 5, krzyw * .6 * Math.sin(y)];
  const rura = (bok, y0, y1, r0, r1, u0, u1, n) => { const s = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= bok; i++) { const t = j / n, y = y0 + (y1 - y0) * t, a = i / bok * 6.2832, R = r0 + (r1 - r0) * t, [ox, oz] = os(y); P.push(ox + Math.cos(a) * R, y, oz + Math.sin(a) * R); U.push(u0 + (u1 - u0) * i / bok, t * 3 % 1.0001); }
    for (let j = 0; j < n; j++) for (let i = 0; i < bok; i++) { const a = s + j * (bok + 1) + i, b = a + bok + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } };
  /** wstęga: nasada, azymut, długość, szerokość, kąt na początku i końcu, kolumna tekstury */
  const wstega = (y, a, L, w, e0, e1, u0, u1, n, waski = 0) => { const s = P.length / 3; let [px, pz] = os(y), py = y; const skret = (r() - .5) * 1.4; const lam = (r() - .5) * .8;
    for (let j = 0; j <= n; j++) { const t = j / n, e = e0 + (e1 - e0) * Math.pow(t, .8) , az = a + lam * t * t, W = w * .5 * (waski ? 1 - t * .6 : Math.min(1, .45 + t * 3) * Math.pow(1 - t, .55) + .003), tw = skret * t, bx = -Math.sin(az) * Math.cos(tw), bz = Math.cos(az) * Math.cos(tw), by = Math.sin(tw);
      for (let i = 0; i < wp; i++) { const q = wp === 3 ? i - 1 : i * 2 - 1; P.push(px + bx * W * q, py + by * W * q + (wp === 3 && i !== 1 ? W * .35 : 0), pz + bz * W * q); U.push(u0 + (u1 - u0) * i / (wp - 1), .02 + t * .96); }
      const d = L / n; px += Math.cos(az) * Math.cos(e) * d; pz += Math.sin(az) * Math.cos(e) * d; py += Math.sin(e) * d; }
    for (let j = 0; j < n; j++) for (let i = 0; i < wp - 1; i++) { const a = s + j * wp + i, b = a + wp; I.push(a, b, a + 1, b, b + 1, a + 1); } };
  const H = 2.12; rura([5, 3, 3][st], 0, H, .0155, .007, .51, .69, [6, 3, 1][st]);
  const n = [12, 10, 7][st], a0 = r() * 6.28;
  for (let i = 0; i < n; i++) { const t = (i + .3 + r() * .4) / n, y = .22 + t * 1.8, sucha = r() < (t < .4 ? .95 : .38), k = Math.sin(Math.min(1, t * 1.15 + .12) * 3.0), L = (.5 + .45 * k) * (.85 + r() * .3) * (sucha ? .88 : 1);
    wstega(y, a0 + i * Math.PI + (r() - .5) * 1.1, L, (.062 + .035 * k) * (1 + st * .28), sucha ? .7 + r() * .3 : 1.15 + r() * .2, sucha ? -1.55 - r() * .25 : -.75 - r() * .7, sucha ? .255 : .005, sucha ? .495 : .245, segL); }
  if (st < 2) for (let k = 0; k < (r() < .4 ? 2 : 1); k++) {   // kolba w koszulce: wrzeciono odchylone od łodygi
    const y = .95 + k * .22, a = a0 + 1.5 + k * 3, s = P.length / 3, b = st ? 4 : 6, m = st ? 3 : 5; const [ox, oz] = os(y);
    for (let j = 0; j <= m; j++) for (let i = 0; i <= b; i++) { const t = j / m, R = .031 * Math.sin(Math.min(1, t * .93 + .07) * 3.14) + .004, f = i / b * 6.283, w = .02 + t * .1; P.push(ox + Math.cos(a) * w + Math.cos(f) * R, y + t * .27, oz + Math.sin(a) * w + Math.sin(f) * R); U.push(.71 + .13 * i / b, t); }
    for (let j = 0; j < m; j++) for (let i = 0; i < b; i++) { const a = s + j * (b + 1) + i, c = a + b + 1; I.push(a, c, a + 1, c, c + 1, a + 1); }
    if (!st) for (let i = 0; i < 3; i++) wstega(y + .25, a + i * 2, .12, .008, .9, -1.2, .87, .9, 2, 1); }
  for (let i = 0, m = [8, 4, 3][st]; i < m; i++) wstega(H - .03 + i / m * .1, i * 2.4 + a0, .2 + r() * .12, .013 * (1 + st * .6), 1.5 - r() * .7, .9 - r() * 1.1, .86, .99, st ? 1 : 3, 1);
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); return G;
}
/** Resztki na ziemi: połamana łodyga, zwinięte liście, kępka trawy. */
function smiec(ziarno) {
  const r = los(ziarno), P = [], U = [], I = [];
  const pasek = (x, z, a, L, w, y0, wys, u0, u1, n) => { const s = P.length / 3; for (let j = 0; j <= n; j++) { const t = j / n, W = w * (1 - t * .75) / 2, ox = Math.cos(a) * L * t, oz = Math.sin(a) * L * t, y = y0 + (wys > .12 ? wys * Math.sin(t * 1.9) : wys * Math.sin(t * 3.1) + .004); for (const q of [-1, 1]) { P.push(x + ox - Math.sin(a) * W * q, y + q * .01, z + oz + Math.cos(a) * W * q); U.push(q < 0 ? u0 : u1, .05 + t * .9); } } for (let j = 0; j < n; j++) { const b = s + j * 2; I.push(b, b + 2, b + 1, b + 2, b + 3, b + 1); } };
  for (let i = 0; i < 4; i++) pasek((r() - .5) * .8, (r() - .5) * .8, r() * 6.3, .25 + r() * .3, .034, .005, .02 + r() * .05, .26, .49, 4);
  for (let i = 0; i < 2; i++) pasek((r() - .5) * .8, (r() - .5) * .8, r() * 6.3, .25 + r() * .3, .025, .012, .01, .52, .68, 1);
  const x = (r() - .5) * .5, z = (r() - .5) * .5; for (let i = 0; i < 9; i++) pasek(x + (r() - .5) * .1, z + (r() - .5) * .1, r() * 6.3, .05 + r() * .12, .008, 0, .13 + r() * .16, .05, .2, 3);
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); return G;
}

const WSTEP = `uniform float uCzas, uWiatr; uniform vec4 uUg[6]; uniform vec2 uGr;
#ifdef USE_INSTANCING
varying float vWys, vFaza;
#endif
`, UGIECIE = `vec3 transformed = position;
#ifdef USE_INSTANCING
{ vec3 kor = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz; float sk = length(instanceMatrix[1].xyz), hh = position.y * sk, kk = pow(max(hh, 0.) / 2.4, 1.6), faza = instanceColor.y, od_r = length(position.xz);
  vec3 od = vec3(0.); float fala = sin(uCzas * .8 - kor.x * .16 - kor.z * .11) * .5 + .5; fala *= fala;
  od.xz += (vec2(.8, -.5) * (fala * .3 * uWiatr + .015) + vec2(sin(uCzas * 1.7 + faza * 6.3), cos(uCzas * 1.4 + faza * 9.)) * (.012 + .05 * uWiatr)) * kk;
  od.y += sin(uCzas * (2.5 + faza * 3.) + position.y * 7. + faza * 20.) * od_r * (.015 + .13 * uWiatr * (.4 + fala));
  for (int i = 0; i < 6; i++) if (uUg[i].w > .01) { vec2 d = kor.xz - uUg[i].xy; float l = length(d), f = smoothstep(uUg[i].z, uUg[i].z * .15, l) * uUg[i].w; d = l > .01 ? d / l : vec2(1., 0.); od.xz += d * f * pow(max(hh, 0.) / 2.4, 1.1) * 1.15; od.y -= f * hh * .3; }
  if (instanceColor.z > .25) { bool kr = instanceColor.z > .75; float g = kr ? uGr.y : uGr.x; g = smoothstep(0., 1., clamp(g * 1.7 - faza * .7, 0., 1.)); vec2 d = kr ? kor.xz - vec2(0., -6.) : vec2(kor.x, .2); od.xz += normalize(d + .01) * (1. - g) * hh * .8; od.y -= (1. - g) * position.y * sk; if (g < .01) od = -mat3(instanceMatrix) * position; }
  transformed += transpose(mat3(instanceMatrix)) * od / (sk * sk); vWys = hh + (1. - instanceColor.x) * .9; vFaza = faza; }
#endif
`;

/** f(x, z): odległość ze znakiem od brzegu ścieżek (<0 = ścieżka), grupa(x, z): 0 | .5 wejście | 1 krąg */
export default function (ctx, f, grupa) {
  const U = { uCzas: { value: 0 }, uWiatr: { value: .35 }, uUg: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 1, 0)) }, uGr: { value: new THREE.Vector2(0, 1) } };
  const map = teksturaLiscia(), mat = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }), glebia = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  const wierz = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WSTEP).replace('#include <begin_vertex>', UGIECIE); };
  glebia.onBeforeCompile = wierz;
  mat.onBeforeCompile = s => { wierz(s); s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWys, vFaza;').replace('#include <color_fragment>', `
      float suchosc = fract(vFaza * 7.3); diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(.4, .5, .1)) * vec3(1.32, 1.06, .62), suchosc * .65) * (.72 + .5 * fract(vFaza * 3.7));
      diffuseColor.rgb *= mix(.34, 1., smoothstep(-.1, 1.7, vWys));`)
      // światło prześwieca przez liść: druga strona też jest jasna, cieplejsza
      .replace('#include <lights_lambert_pars_fragment>', THREE.ShaderChunk.lights_lambert_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = (dotNL * .8 + .15 + saturate(-dot(geometryNormal, directLight.direction)) * vec3(.62, .58, .26)) * directLight.color;')); };
  const GEO = [0, 1, 2, 3].map(w => [0, 1, 2].map(s => lodyga(11 + w * 17, s))), SM = [smiec(3), smiec(8)];

  const kawalki = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sk = new THREE.Vector3();
  const zrob = (geo, lista, x, z, cien) => { if (!lista.length) return null; const M = new THREE.InstancedMesh(geo, mat, lista.length), kol = new Float32Array(lista.length * 3);
    lista.forEach((d, i) => { p.set(d[0] - x, d[6] || 0, d[1] - z); q.setFromEuler(e.set(d[3], d[2], d[4])); m.compose(p, q, sk.setScalar(d[5])); M.setMatrixAt(i, m); kol[i * 3] = cien ? 1 : 0; kol[i * 3 + 1] = d[7]; kol[i * 3 + 2] = d[8] || 0; });
    M.instanceColor = new THREE.InstancedBufferAttribute(kol, 3); M.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.2, 0), 7); M.position.set(x, 0, z); M.customDepthMaterial = glebia; M.castShadow = cien; M.receiveShadow = true; M.visible = false;
    // księżyc rzuca cień tylko w szopie i kukurydzy nie rysuje
    if (cien) { let n; M.onBeforeShadow = (_, __, ___, k) => { n = M.count; if (k.isOrthographicCamera) M.count = 0; }; M.onAfterShadow = () => { M.count = n; }; }
    ctx.scena.add(M); return M; };
  let ileLodyg = 0;
  for (let kx = -10; kx < 10; kx++) for (let kz = -15; kz < 15; kz++) {
    const r = los((kx + 50) * 1009 + kz * 31 + 7), x0 = kx * KAW, z0 = kz * KAW, L = [], S = [];
    for (let i = Math.ceil(x0 / RZAD); i * RZAD < x0 + KAW; i++) for (let z = z0 + r() * CO; z < z0 + KAW; z += CO * (.7 + r() * .6)) {
      const x = i * RZAD + (r() - .5) * .1, d = f(x, z), g = grupa(x, z); if (r() < .04) continue;
      if (!g && d < .06) continue; const brzeg = g ? 1 : Math.min(1, .86 + d * .12);
      L.push([x, z, r() * 6.28, (r() - .5) * .16, (r() - .5) * .16, (1.0 + r() * .22) * brzeg, 0, r(), g]); }
    for (let i = 0; i < 46; i++) { const x = x0 + r() * KAW, z = z0 + r() * KAW, d = f(x, z); if (d < -1.1 && r() < .8 || x > 28.6 && x < 39.4 && z > -48.4 && z < -39.6) continue; S.push([x, z, r() * 6.28, 0, 0, .6 + r() * .7, .005, r(), 0]); }
    ileLodyg += L.length; const cx = x0 + KAW / 2, cz = z0 + KAW / 2, wariant = Math.floor(los(kx * 71 + kz * 13 + 900)() * 4);
    kawalki.push({ x: cx, z: cz, wariant, st: 2, L: zrob(GEO[wariant][2], L, cx, cz, true), S: zrob(SM[wariant % 2], S, cx, cz, false) }); }

  const cel = Array.from({ length: 6 }, () => ({ x: 0, z: 0, r: 1, s: 0, k: 9 })); let ox = 1e9, oz = 1e9;
  return { U, mat, kawalki, ileLodyg,
    ugnij(x, z, r = 1, sila = 1) { let c = cel.find(c => c.s > .01 && Math.hypot(c.x - x, c.z - z) < 1.2) || cel.reduce((a, b) => b.k > a.k ? b : a); c.x = x; c.z = z; c.r = r; c.s = Math.max(sila, .02); c.k = 0; },
    krok(dt, kam) {
      U.uCzas.value += dt * (.7 + U.uWiatr.value);
      cel.forEach((c, i) => { const u = U.uUg.value[i]; c.k += dt; if (c.k > .12) c.s = 0; if (Math.hypot(u.x - c.x, u.y - c.z) > 1.5) u.w = 0; u.x = c.x; u.y = c.z; u.z = c.r; u.w += (c.s - u.w) * Math.min(1, dt * (c.s > u.w ? 9 : 2)); });
      if (Math.hypot(kam.x - ox, kam.z - oz) < .7) return; ox = kam.x; oz = kam.z;
      for (const k of kawalki) { let dx = k.x - ox; const prz = Math.round(dx / 160) * 160; dx -= prz; const d = Math.hypot(dx, k.z - oz), wid = d < ZASIEG;
        if (k.L) { k.L.visible = wid; if (wid) { k.L.position.x = k.x - prz; k.L.geometry = GEO[k.wariant][d < BLISKO ? 0 : d < SREDNIO ? 1 : 2]; k.L.updateMatrixWorld(); } }
        if (k.S) { k.S.visible = d < 22; if (k.S.visible) { k.S.position.x = k.x - prz; k.S.updateMatrixWorld(); } } }
    } };
}
