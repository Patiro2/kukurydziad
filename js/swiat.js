// Świat: mapa ścieżek, kolizje, A*, ziemia, niebo, światła, zamykanie przejść. Umowa: ../SPOILERY.md
import * as THREE from './three.module.min.js';
import { tekstura } from './glb.js';
import lan from './kukurydza.js';
import rekwizyty from './rekwizyty.js';

const MIEJSCA = { auto: { x: 0, z: 76, r: 6 }, oboz: { x: -4, z: 42, r: 6 }, przyczepa: { x: -52, z: 24, r: 7 }, stol: { x: 48, z: 30, r: 8 }, studnia: { x: -44, z: -34, r: 6 }, stodola: { x: 34, z: -44, r: 11 }, krag: { x: 0, z: -6, r: 8 } };
const LINIE = [
  [0, 76, 0, 54, 16, 54, 16, 42, -4, 42], [-4, 42, -20, 42, -20, 28, -36, 28, -36, 40, -52, 40, -52, 24], [16, 42, 16, 26, 32, 26, 32, 44, 48, 44, 48, 30],
  [-52, 24, -52, 4, -36, 4, -36, -14, -56, -14, -56, -34, -44, -34], [48, 30, 48, 8, 62, 8, 62, -20, 34, -20, 34, -34], [-44, -34, -44, -54, -12, -54, -12, -40, 12, -40, 12, -28, 34, -28],
  [0, -6, 0, 16, -20, 16, -20, 28], [-36, 4, -20, 4, -20, 16], [16, 26, 16, 16, 0, 16], [0, -6, 0, -28, 12, -28],                       // środek i połączenia
  [32, 44, 32, 60, 16, 60, 16, 54], [-14, 42, -14, 58, -36, 58, -36, 40], [-56, -14, -72, -14, -72, 44, -52, 44, -52, 40],               // pętle
  [48, 44, 62, 44, 62, 62], [62, 8, 73, 8, 73, 34], [-44, -54, -66, -54, -66, -70], [-12, -54, -12, -70, 16, -70], [62, -20, 62, -58], [-20, 4, -20, -34], [16, 16, 30, 10, 30, -8]];  // ślepe zaułki
const SZER = 1.2, TORBA = { x: -67, z: -36, r: .9 };
const odc = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return [x - ax - t * dx, z - az - t * dz]; };
const wKregu = (x, z) => Math.hypot(x, z + 6) < 8.4, wWejsciu = (x, z) => Math.abs(x) < 2.6 && z > 59 && z < 71.5;

export default async function (ctx) {
  const { scena } = ctx;
  // ---------- pole odległości od brzegu ścieżek (<0 na ścieżce), siatka 0,5 m, x zawija się co 160 m ----------
  const licz = (x, z) => { const wx = x + Math.sin(z * .62 + 1) * .2 + Math.sin(z * .23) * .22, wz = z + Math.sin(x * .57) * .2 + Math.sin(x * .21 + 2) * .22; let d = 9;
    for (const L of LINIE) for (let i = 0; i < L.length - 2; i += 2) { const [a, b] = odc(wx, wz, L[i], L[i + 1], L[i + 2], L[i + 3]); d = Math.min(d, Math.hypot(a, b) - SZER); }
    for (const k in MIEJSCA) { const m = MIEJSCA[k]; d = Math.min(d, Math.hypot(x - m.x, z - m.z) - m.r + Math.sin(Math.atan2(z - m.z, x - m.x) * 5) * .25); }
    return Math.min(d, Math.hypot(x - TORBA.x, z - TORBA.z) - TORBA.r, Math.abs(z - 76) - 3.3); };
  const NX = 320, NZ = 480, ZP = -120, pole = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) pole[j * NX + i] = licz(-80 + i / 2, ZP + j / 2);
  const f = (x, z) => { const a = (((x + 80) % 160 + 160) % 160) * 2, b = Math.max(0, Math.min(NZ - 1.01, (z - ZP) * 2)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, i2 = (i + 1) % NX; return (pole[j * NX + i % NX] * (1 - u) + pole[j * NX + i2] * u) * (1 - v) + (pole[(j + 1) * NX + i % NX] * (1 - u) + pole[(j + 1) * NX + i2] * u) * v; };
  const zam = { wejscie: 0, krag: 1 }, zarosle = (x, z) => zam.krag && wKregu(x, z) || zam.wejscie && wWejsciu(x, z);

  const RK = await rekwizyty(ctx), { R, kola, sciany, drzwi } = RK;
  const K = lan(ctx, f, (x, z) => wKregu(x, z) && Math.hypot(x, z + 6) > .5 ? 1 : wWejsciu(x, z) && f(x, z) < .06 ? .5 : 0);

  // ---------- kolizje ----------
 
  function kolizja(p, r = .3) {
    for (const k of kola) { const dx = p.x - k.x, dz = p.z - k.z, m = k.r + r, l = Math.hypot(dx, dz); if (l < m) { const s = m / (l || 1); p.x = k.x + (l ? dx : 1) * s; p.z = k.z + dz * s; } }
    for (const s of sciany) { if (s.gdy && !s.gdy()) continue; let [dx, dz] = odc(p.x, p.z, s.ax, s.az, s.bx, s.bz), m = s.r + r, l = Math.hypot(dx, dz); if (l < 1e-6) { l = 1e-3; dx = Math.abs(s.bz - s.az) > Math.abs(s.bx - s.ax) ? l : 0; dz = l - dx; } if (l < m) { p.x += dx * (m / l - 1); p.z += dz * (m / l - 1); } }
    if (p.z > 81) p.z = 81; return p; }

  // ---------- A* na siatce 1 m ----------
  const GX = 160, GZ = 164, st = new Uint8Array(GX * GZ), nr = (x, z) => Math.max(0, Math.min(GZ - 1, Math.round(z + 80))) * GX + Math.max(0, Math.min(GX - 1, Math.round(x + 80))), px = i => i % GX - 80, pz = i => Math.floor(i / GX) - 80, wPrzejsciu = (x, z) => Math.abs(x - 34) < 1.2 && Math.abs(z + 40) < 1.6;
  for (let i = 0; i < st.length; i++) { const p = { x: px(i), z: pz(i) }; if (f(p.x, p.z) > -.25 || p.z > 79) continue; const q = kolizja({ ...p }, .32); if (wPrzejsciu(p.x, p.z)) st[i] = Math.abs(p.x - 34) < 1 ? 2 : 0; else if (Math.hypot(q.x - p.x, q.z - p.z) < .02) st[i] = 1; }
  const wolne = i => st[i] === 1 && !zarosle(px(i), pz(i)) || st[i] === 2 && drzwi.otwarte > .5;
  const najblizsza = (x, z) => { let n = nr(x, z); if (wolne(n)) return n; let b = -1, bd = 1e9; for (let i = 0; i < st.length; i++) if (st[i] && wolne(i)) { const d = (px(i) - x) ** 2 + (pz(i) - z) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
  const prosto = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 2); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (!wolne(nr(x, z)) || f(x, z) > -.2) return false; } return true; };
  function trasa(ax, az, bx, bz) {
    const s = najblizsza(ax, az), c = najblizsza(bx, bz); if (s < 0 || c < 0) return []; const G = new Float32Array(GX * GZ).fill(1e9), skad = new Int32Array(GX * GZ).fill(-1), H = [[0, s]], cx = px(c), cz = pz(c); G[s] = 0;
    const wloz = e => { let i = H.push(e) - 1; while (i) { const p = i - 1 >> 1; if (H[p][0] <= e[0]) break; H[i] = H[p]; i = p; } H[i] = e; }, wyjmij = () => { const g = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1][0] < H[k][0]) k++; if (H[k][0] >= e[0]) break; H[i] = H[k]; i = k; } H[i] = e; } return g; };
    while (H.length) { const [, i] = wyjmij(); if (i === c) break; const x = i % GX; for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dz || x + dx < 0 || x + dx >= GX) continue; const j = i + dz * GX + dx; if (j < 0 || j >= st.length || !wolne(j) || dx && dz && !(wolne(i + dx) && wolne(i + dz * GX))) continue; const g = G[i] + Math.hypot(dx, dz) * (1 + Math.max(0, .9 + pole[(pz(j) - ZP) * 2 * NX + (px(j) + 80) * 2]) * .5); if (g < G[j]) { G[j] = g; skad[j] = i; wloz([g + Math.hypot(px(j) - cx, pz(j) - cz), j]); } } }
    if (c !== s && skad[c] < 0) return []; const T = []; for (let i = c; i >= 0; i = skad[i]) T.push({ x: px(i), z: pz(i) }); T.reverse();
    const W = [T[0]]; for (let i = 0; i < T.length - 1;) { let k = i + 1; while (k + 1 < T.length && k - i < 14 && prosto(T[i], T[k + 1])) k++; W.push(T[k]); i = k; } W.push({ x: bx, z: bz }); return W; }
  function losowyPunkt(x, z, min, max) { let b = null, n = 0; for (let i = 0; i < st.length; i++) if (st[i] === 1) { const X = px(i), Z = pz(i), d = Math.hypot(X - x, Z - z); if (d >= min && d <= max && Z < 72 && !wSzopie(X, Z) && wolne(i) && Math.random() < 1 / ++n) b = { x: X, z: Z }; } return b; }
  const wSzopie = (x, z) => x > 28.9 && x < 39.1 && z > -48.1 && z < -39.9;

  // ---------- ziemia ----------
  const [gleba, sciezka] = await Promise.all(['gleba', 'sciezka'].map(n => tekstura(`zasoby/tekstury/${n}.webp`, { powtorz: true })));
  const maska = new THREE.DataTexture(new Uint8Array(NX * NZ), NX, NZ, THREE.RedFormat); for (let i = 0; i < pole.length; i++) maska.image.data[i] = Math.max(0, Math.min(255, 128 - pole[i] * 60)); maska.wrapS = THREE.RepeatWrapping; maska.magFilter = maska.minFilter = THREE.LinearFilter; maska.needsUpdate = true;
  const zm = new THREE.MeshLambertMaterial({ map: gleba }); zm.onBeforeCompile = s => { s.uniforms.uSc = { value: sciezka }; s.uniforms.uMa = { value: maska }; s.uniforms.uGr = K.U.uGr;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSw = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSw; uniform sampler2D uSc, uMa; uniform vec2 uGr;
      float naS(vec2 p) { return smoothstep(.40, .62, texture2D(uMa, vec2((p.x + 80.25) / 160., (p.y + 120.25) / 240.)).r); }
      float lum(vec3 c) { return dot(c, vec3(.35, .5, .15)); }`)
    .replace('#include <map_fragment>', `vec2 pw = vSw.xz; float sc = naS(pw + (texture2D(uSc, pw * .11).rg - .4) * 1.6);
      if (abs(pw.x) < 3.) sc *= 1. - uGr.x * smoothstep(59., 61., pw.y + (sc - .5) + sin(pw.x * 4.) * .3) * step(pw.y, 72.); sc *= 1. - uGr.y * step(length(pw - vec2(0., -6.)), 8.4);
      float droga = smoothstep(4., 3., abs(pw.y - 76.)), kol = 0.; if (droga > 0.) { float a = abs(abs(pw.y - 76.) - .75); kol = droga * smoothstep(.34, .1, a); }
      vec3 g1 = texture2D(map, pw * .42).rgb, g2 = texture2D(uSc, pw * .31).rgb; float plamy = texture2D(uSc, pw * .037).g;
      float bruzda = cos(pw.x * 8.3776) * (1. - sc); vec3 kz = mix(g1 * (.62 + .2 * bruzda), g2 * vec3(1.25, 1.2, 1.12) * (.75 + plamy * .7), sc * .88); kz *= 1. - kol * .38; diffuseColor.rgb *= kz * 1.25;`)
    .replace('#include <normal_fragment_maps>', `{ float e = .02, h = lum(g1) * (1. - sc) * .05 + lum(g2) * sc * .035; vec2 g = vec2(lum(texture2D(map, (pw + vec2(e, 0.)) * .42).rgb) * (1. - sc) * .05 + lum(texture2D(uSc, (pw + vec2(e, 0.)) * .31).rgb) * sc * .035 - h, lum(texture2D(map, (pw + vec2(0., e)) * .42).rgb) * (1. - sc) * .05 + lum(texture2D(uSc, (pw + vec2(0., e)) * .31).rgb) * sc * .035 - h) / e;
      g.x -= sin(pw.x * 8.3776) * .55 * (1. - sc); normal = normalize((viewMatrix * vec4(normalize(vec3(-g.x, 1., -g.y)), 0.)).xyz); }`); };
  const ziemia = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), zm); ziemia.receiveShadow = true; ziemia.frustumCulled = false; scena.add(ziemia);

  // ---------- niebo, mgła, księżyc ----------
  const MGLA = new THREE.Color(0x121a22); scena.fog = new THREE.FogExp2(MGLA, .043); const ksiezyc = new THREE.Vector3(0, .17, -1).normalize(), un = { uK: { value: ksiezyc }, uT: K.U.uCzas, uM: { value: MGLA } };
  const niebo = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: un, vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 uK, uM; uniform float uT;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); } float fb(vec2 p) { return n(p) * .5 + n(p * 2.1) * .27 + n(p * 4.3) * .15 + n(p * 9.1) * .08; }
      void main() { vec3 v = normalize(d); float c = dot(v, uK), y = max(v.y, 0.); vec3 k = mix(vec3(.052, .078, .105), vec3(.008, .013, .026), smoothstep(0., .55, y));
        float kat = acos(clamp(c, -1., 1.)), R = .085; k += vec3(.34, .37, .36) * exp(-kat * 7.) * .42 + vec3(.1, .13, .15) * exp(-kat * 1.8) * .55;
        vec2 cp = v.xz / (v.y + .16); float ch = smoothstep(.42, .78, fb(cp * 1.3 + vec2(uT * .006, 0.))); 
        vec3 q = v * 190.; vec3 id = floor(q); float s = h(id.xy + id.z * 17.); if (s > .9965) { float r = length(fract(q) - .5); k += vec3(.75, .85, 1.) * smoothstep(.34, 0., r) * (s - .9965) * 260. * (1. - ch) * smoothstep(.04, .3, y); }
        vec3 bok = normalize(cross(vec3(0., 1., 0.), uK)); vec2 t = vec2(dot(v, bok), v.y - uK.y) / R; float dysk = smoothstep(R, R * .965, kat); float morze = fb(t * 1.7 + 3.) * .8 + fb(t * 5.) * .25;
        k = mix(k, vec3(1., .93, .76) * (1.18 - .75 * smoothstep(.35, .72, morze)) * (1. - .22 * dot(t, t)), dysk);
        k = mix(k, vec3(.045, .06, .075) + vec3(.34, .34, .3) * exp(-kat * 5.5), ch * .72); k = mix(uM, k, smoothstep(-.02, .06, v.y));
        gl_FragColor = vec4(k, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); niebo.frustumCulled = false; niebo.renderOrder = -1; scena.add(niebo);
  const hemi = new THREE.HemisphereLight(0x8fa8c8, 0x2a2620, .55), sw = new THREE.DirectionalLight(0xa9c2e6, .85); sw.shadow.mapSize.set(2048, 2048); Object.assign(sw.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 1, far: 60 }); sw.shadow.camera.updateProjectionMatrix(); sw.shadow.bias = -.0008; sw.shadow.normalBias = .02; sw.shadow.radius = 1.5; sw.castShadow = true; sw.shadow.autoUpdate = false; sw.shadow.needsUpdate = true; scena.add(hemi, sw, sw.target);
  const lampy = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 10, 1.6); scena.add(l); return l; });
  // kłęby mgły nad ziemią
  const mt = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const mgly = Array.from({ length: 12 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mt, color: 0x4a5c6c, transparent: true, opacity: 0, depthWrite: false, fog: false })); s.scale.set(7 + i % 3 * 2, 2, 1); s.userData = { x: 1e9, z: 0, t: i }; scena.add(s); return s; });

  R.auto.userData.swiec(true); R.krzeslo_krag.visible = R.statyw_krag.visible = false; const kragKola = kola.slice(-2);
  let wiatr = .35, swK = 0, klSz = 0; const D = R.drzwi = drzwi;
  const zmien = v => k => { if (k === 'drzwi') { D.cel = 1 - v; if (!v) R.klodka.visible = false; } else { zam[k] = v; if (k === 'krag') { R.krzeslo_krag.visible = R.statyw_krag.visible = !v; if (v) kola.splice(0, kola.length, ...kola.filter(o => !kragKola.includes(o))); else if (!kola.includes(kragKola[0])) kola.push(...kragKola); } } };
  const S = {
    MIEJSCA, rekwizyty: R, krzesla: RK.krzesla, ksiezyc, kolizja, trasa, losowyPunkt, zamknij: zmien(1), otworz: zmien(0), ugnij: K.ugnij, lan: K, swiatlaAuta: wl => R.auto.userData.swiec(wl),
    naSciezce: (x, z) => f(x, z) < 0 && !zarosle(x, z), wLanie: (x, z) => zarosle(x, z) ? 1 : Math.max(0, Math.min(1, f(x, z) / .7 + .1)) * (f(x, z) > 0 ? 1 : 0),
    podloga: (x, z) => wSzopie(x, z) ? 'drewno' : S.wLanie(x, z) > .3 ? 'lan' : Math.abs(z - 76) < 3.3 ? 'droga' : 'ziemia',
    get wiatr() { return wiatr; }, set wiatr(v) { wiatr = Math.max(0, Math.min(1, v)); },
    krok(dt) {
      const k = ctx.kamera.getWorldPosition(new THREE.Vector3()), gr = ctx.gracz?.poz, U = K.U; U.uWiatr.value += (wiatr - U.uWiatr.value) * Math.min(1, dt * 1.5);
      const w = U.uGr.value; w.x += Math.sign(zam.wejscie - w.x) * Math.min(Math.abs(zam.wejscie - w.x), dt / 2.5); w.y += Math.sign(zam.krag - w.y) * Math.min(Math.abs(zam.krag - w.y), dt / 4.5);
      if (gr) K.ugnij(gr.x, gr.z, .75, .8); K.krok(dt, k);
      D.otwarte += Math.sign(D.cel - D.otwarte) * Math.min(Math.abs(D.cel - D.otwarte), dt * (D.cel ? .9 : 3.5)); const e = D.otwarte * D.otwarte * (3 - 2 * D.otwarte); for (const s of D.skrzydla) s.rotation.y = s.userData.s * e * 1.95;
      // księżyc zawsze stoi za palem: kompas i niepokój; blisko pala się zatrzymuje
      const dx = -k.x, dz = -6 - k.z, l = Math.hypot(dx, dz); if (l > 16) { const a = Math.atan2(dx, -dz), b = Math.atan2(ksiezyc.x, -ksiezyc.z), r = Math.atan2(Math.sin(a - b), Math.cos(a - b)), n = b + (Math.abs(r) > .5 ? r : r * Math.min(1, dt * 1.2)); ksiezyc.set(Math.sin(n), .17, -Math.cos(n)).normalize(); }
      const wS = Math.hypot(k.x - 34, k.z + 44) < 17; if (wS) { sw.target.position.set(34, 1, -44); klSz++; } else sw.target.position.set(k.x, 0, k.z);
      sw.position.set(sw.target.position.x + ksiezyc.x * 30, sw.target.position.y + 15, sw.target.position.z + ksiezyc.z * 30); sw.target.updateMatrixWorld(); sw.shadow.intensity = wS ? 1 : 0; if (wS && klSz % 2) sw.shadow.needsUpdate = true;
      // pal z daleka jest większy niż w rzeczywistości (do ×1,8), żeby wystawał ponad łan; z bliska ma prawdziwe 7 m
      const pow = 1 + .8 * Math.min(1, Math.max(0, (l - 22) / 45)), np = ctx.postacie?.dziad?.naPalu; R.pal.scale.setScalar(pow); if (np) { np.userData.y0 ??= np.position.y; np.scale.setScalar(pow); np.position.y = np.userData.y0 * pow; }
      // dwa światła punktowe wędrują do najbliższych lamp (stała liczba świateł = bez przebudowy shaderów)
      swK += dt; const bl = RK.swiatla.map(s => [s, (s.p.x - k.x) ** 2 + (s.p.z - k.z) ** 2]).sort((a, b) => a[1] - b[1]);
      lampy.forEach((L, i) => { const [s, d] = bl[i], m = s.mig || 0; L.position.copy(s.p); L.color.set(s.k); L.distance = s.z; const moc = s.krag ? (1 - w.y) * 5 : s.moc * (s.wyl ? 0 : 1); L.intensity = moc * Math.max(0, Math.min(1, (45 - Math.sqrt(d)) / 8)) * (1 - m * .28 * (.5 + .5 * Math.sin(swK * 9 + Math.sin(swK * 5.3) * 2)) * (.6 + .4 * Math.sin(swK * 23))); });
      for (const s of mgly) { const u = s.userData; u.t += dt; if (Math.hypot(u.x - k.x, u.z - k.z) > 30) { const p = losowyPunkt(k.x, k.z, 9, 28); if (!p) continue; u.x = p.x; u.z = p.z; u.t = 0; } s.position.set(u.x + Math.sin(u.t * .13) * 1.5, .55, u.z + Math.cos(u.t * .1) * 1.5); s.material.opacity = Math.min(.13, u.t * .03) * Math.min(1, Math.max(0, (Math.hypot(u.x - k.x, u.z - k.z) - 3) / 6)); }
    },
    /** GRA.swiat.sprawdz(): droga do każdego miejsca i ścieżki wolne od rekwizytów; zwraca listę błędów. */
    sprawdz() { const bl = [], z0 = { ...zam }, d0 = D.otwarte; zam.krag = zam.wejscie = 0; D.otwarte = 1; const dl = {}, dlug = (a, b) => { const T = trasa(a.x, a.z, b.x, b.z); if (!T.length) return -1; return T.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - T[i].x, p.z - T[i].z), 0); };
      for (const k in MIEJSCA) { dl[k] = Math.round(dlug({ x: 0, z: 73 }, MIEJSCA[k])); if (dl[k] < 0) bl.push('brak drogi: ' + k); } const w = {}; for (const [a, b] of [['oboz', 'przyczepa'], ['oboz', 'stol'], ['przyczepa', 'studnia'], ['stol', 'stodola'], ['studnia', 'stodola'], ['krag', 'auto']]) w[a + '-' + b] = Math.round(dlug(MIEJSCA[a], MIEJSCA[b]));
      for (const L of LINIE) for (let i = 0; i < L.length - 2; i += 2) for (let t = 0; t <= 1; t += .02) { const x = L[i] + (L[i + 2] - L[i]) * t, z = L[i + 1] + (L[i + 3] - L[i + 1]) * t; if (Object.values(MIEJSCA).some(m => Math.hypot(x - m.x, z - m.z) < m.r)) continue; const q = kolizja({ x, z }, .5); if (Math.hypot(q.x - x, q.z - z) > .01) bl.push(`rekwizyt na ścieżce ${x.toFixed(1)}, ${z.toFixed(1)}`); }
      for (const n in R) if (R[n].isObject3D && !/szopa|deska/.test(n)) { const p = R[n].position; let ok = 0; for (let a = 0; a < 6.3; a += .3) for (const o of [.8, 1.2, 1.7, 2.1]) { const x = p.x + Math.cos(a) * o, z = p.z + Math.sin(a) * o, q = kolizja({ x, z }, .3); if (Math.hypot(q.x - x, q.z - z) < .01 && (f(x, z) < 0 || n === 'torba')) ok++; } if (!ok) bl.push('nie da się podejść: ' + n); }
      Object.assign(zam, z0); D.otwarte = d0; return { bledy: bl, zAuta: dl, miedzy: w, lodygi: K.ileLodyg }; }
  };
  S.krok(1e-3); return S;
}
