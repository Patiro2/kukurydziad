// Gracz: ruch, oczy, hałas, latarka. Umowa: ../SPOILERY.md. Charakter ruchu kamery przeniesiony ze strzelnicy (kamera_ruch.js + chod.js).
const ST = Math.PI / 180, CHOD = 2.3, BIEG = 4.6, KUC = 1.1, OKO = 1.65, OKO_KUC = 1.0, R = .3, POLE = 80, POLNOC_WYJSCIE = 66;   // za północnym skrajem wychodzi się w łanie tuż przed drogą, nie na niej
const CD = 45, MOC = 45;   // latarka: zasięg [m] i siła [cd]
const ku = (a, b, dt, t) => a + (b - a) * (1 - Math.exp(-dt / t)), gl = x => (x = Math.max(0, Math.min(1, x))) * x * (3 - 2 * x), kat = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Plama latarki: jasny środek, pierścienie odbłyśnika, nierówny brzeg. */
function plama(THREE) {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + .5) / N * 2 - 1, v = (y + .5) / N * 2 - 1, a = Math.atan2(v, u), r = Math.hypot(u * 1.02 + .02, v) * (1 + .025 * Math.sin(3 * a + 1) + .015 * Math.sin(7 * a + 2) + .008 * Math.sin(17 * a));
    let j = .62 * Math.exp(-r * r * 14) + .3 * (1 - gl((r - .25) / .62)) + .05 * (1 - gl((r - .6) / .38)); j *= 1 + .1 * Math.sin(r * 26 + .6 * Math.sin(2 * a)) * gl(r * 3); j = Math.max(0, Math.min(1, j)) ** (1 / 2.2) * 255;
    im.data.set([j, j * .985, j * .95, 255], (y * N + x) * 4); }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export default async function (ctx) {
  const { THREE, kamera, scena, zd } = ctx, kl = new Set(), poz = new THREE.Vector3(0, 0, 71);
  const kier = new THREE.Vector3(), w1 = new THREE.Vector3(), qL = new THREE.Quaternion();
  let vx = 0, vz = 0, kk = 0, kucStale = false, faza = 0, pol = 0, ile = 1, ileCel = 1, sila = 0, blok = false, zmeczony = false, odpoczynek = 0, podb = 0, hal = 0, gra = false;
  let patrzy = null, drg = 0, drgCzas = 1, drgSila = 0, t = 0, mrug = 0, mrugDo = 0, ciemno = false, jasnosc = 0, nowaLatarka = true;

  const S = new THREE.SpotLight(0xffe2b4, 0, CD, 30 * ST, .3, .6); S.map = plama(THREE); S.castShadow = true; S.shadow.mapSize.set(2048, 2048); S.shadow.camera.near = .15; S.shadow.bias = -.0006; S.shadow.normalBias = .02; S.shadow.radius = 2;
  scena.add(S, S.target);   // zawsze w scenie, zgaszona ma siłę 0: zmiana liczby świateł przebudowałaby wszystkie materiały (zacięcie)

  const latarka = { wl: false, bateria: 1, swiatlo: S,
    przelacz(b = !latarka.wl) { b = !!b && latarka.bateria > .01; if (b === latarka.wl) return; latarka.wl = b; nowaLatarka = true; ctx.dzwiek?.graj?.('latarka'); zd.emit('latarka', { wl: b }); },
    mrugaj(s = 1) { mrug = Math.max(mrug, s); } };
  const G = { poz, yaw: 0, pitch: 0, predkosc: 0, bieg: false, kuca: false, wLanie: 0, bezruch: 0, halas: 0, kondycja: 1, latarka, czulosc: 1,
    wysOka: null,   // [m] scenka na siedząco; null = zwykła wysokość
    zablokuj(b) { blok = !!b; if (blok) { kl.clear(); vx = vz = 0; } },
    teleport(x, z, yaw) { poz.set(x, 0, z); if (yaw !== undefined) G.yaw = yaw; G.pitch = 0; vx = vz = G.predkosc = 0; patrzy = null; nowaLatarka = true; oczy(0); },
    patrzNa(v, czas = 1) { patrzy = { v: v.clone(), t: 0, czas: Math.max(.01, czas), y0: G.yaw, p0: G.pitch }; },
    wstrzasnij(s = .5, czas = .5) { if (s < drgSila * (drg / drgCzas) ** 2) return; drgSila = s; drg = drgCzas = Math.max(.05, czas); },
    /** Dokłada się i gaśnie w ok. 1 s, więc `.9 * dt` co klatkę trzyma hałas .9. */
    dodajHalas(v) { podb = Math.min(1, podb + v); G.halas = Math.max(G.halas, podb); },
    /** Czy punkt jest w stożku wzroku. Łanu po drodze nie sprawdza. */
    widzi(v, stopnie = 35) { kamera.getWorldDirection(kier); return w1.copy(v).sub(kamera.position).normalize().dot(kier) > Math.cos(stopnie * ST); },
    zajmijMysz: zajmij, krok };

  /** Surowa mysz; woła ui.js, ono też trzyma pauzę. */
  async function zajmij() {
    if (ctx.test || document.pointerLockElement) return; const p = ctx.renderer.domElement;
    try { await p.requestPointerLock({ unadjustedMovement: true }); } catch (e) { if (e.name === 'NotSupportedError') try { await p.requestPointerLock(); } catch {} } }
  const dziala = () => !ctx.pauza && !blok && (ctx.test || document.pointerLockElement);
  zd.on('graj', () => { gra = true; });
  addEventListener('keydown', e => { if (!dziala()) return; if (/^(Key[WASDFC]|Arrow\w+|Space|Control\w+|Shift\w+)$/.test(e.code)) e.preventDefault(); if (e.repeat) return; kl.add(e.code); if (e.code === 'KeyF') latarka.przelacz(); if (e.code === 'KeyC') kucStale = !kucStale; });
  addEventListener('keyup', e => kl.delete(e.code)); addEventListener('blur', () => kl.clear()); zd.on('pauza', () => kl.clear()); document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) kl.clear(); });
  addEventListener('beforeunload', e => { if (gra && !ctx.test) e.preventDefault(); });   // Ctrl (kucanie) + W zamyka kartę: niech chociaż zapyta
  // Windows potrafi zgłosić jeden wielki skok myszy: odrzucany (ze strzelnicy)
  let mv = [0, 0], mt = 0, skok = false;
  const mysz = e => { const dt = Math.min(100, Math.max(1, e.timeStamp - mt)), v = [e.movementX / dt, e.movementY / dt], duzy = Math.abs(e.movementX) > .2 * innerWidth || Math.abs(e.movementY) > .2 * innerHeight; mt = e.timeStamp; skok = !skok && duzy && Math.hypot(...v) > 2 * Math.hypot(...mv); if (!skok) mv = v; return mv.map(x => x * dt); };
  addEventListener('mousemove', e => { if (!document.pointerLockElement || !dziala() || patrzy) return; const [mx, my] = mysz(e), c = .0011 * G.czulosc; G.yaw -= mx * c; G.pitch = Math.max(-1.45, Math.min(1.45, G.pitch - my * c)); });

  function ruch(dt) {
    const sw = ctx.swiat, d = (a, b) => kl.has(a) || kl.has(b), on = dziala(); let f = on ? d('KeyW', 'ArrowUp') - d('KeyS', 'ArrowDown') : 0, b = on ? d('KeyD', 'ArrowRight') - d('KeyA', 'ArrowLeft') : 0; const l = Math.hypot(f, b) || 1; f /= l; b /= l;
    const idzie = !!(f || b); G.kuca = kucStale || d('ControlLeft', 'ControlRight'); G.wLanie = sw?.wLanie?.(poz.x, poz.z) ?? 0;
    if (zmeczony && G.kondycja > .3) zmeczony = false;
    G.bieg = idzie && f > 0 && !G.kuca && !zmeczony && d('ShiftLeft', 'ShiftRight');
    if (G.bieg) { G.kondycja = Math.max(0, G.kondycja - dt / 7); odpoczynek = 0; if (!G.kondycja) zmeczony = true; } else if ((odpoczynek += dt) > .8) G.kondycja = Math.min(1, G.kondycja + dt / (idzie ? 14 : 8));
    const V = (G.kuca ? KUC : G.bieg ? BIEG : CHOD) * (f < 0 ? .8 : 1) * (1 - .55 * G.wLanie), s = Math.sin(G.yaw), c = Math.cos(G.yaw), tau = idzie ? .11 : .07;
    vx = ku(vx, (-f * s + b * c) * V, dt, tau); vz = ku(vz, (-f * c - b * s) * V, dt, tau); if (!idzie && Math.hypot(vx, vz) < .03) vx = vz = 0;
    const x0 = poz.x, z0 = poz.z, n = Math.max(1, Math.ceil(Math.hypot(vx, vz) * dt / .1)), h = dt / n;   // krótkie odcinki: cienka ściana nie przepuści nawet przy długiej klatce
    for (let i = 0; i < n; i++) { poz.x += vx * h; poz.z += vz * h; sw?.kolizja?.(poz, R); }
    if (dt > 0) { const px = (poz.x - x0) / dt, pz = (poz.z - z0) / dt, p = Math.hypot(px, pz); G.predkosc = p; if (p < Math.hypot(vx, vz) * .98) { vx = px; vz = pz; } }
    // pole bez końca; na południu za drogą nic nie ma
    if (Math.abs(poz.x) > POLE) poz.x -= Math.sign(poz.x) * 2 * POLE; if (poz.z < -POLE) { poz.z = POLNOC_WYJSCIE; sw?.kolizja?.(poz, R); } if (poz.z > POLE) { poz.z = POLE; vz = Math.min(0, vz); }
    poz.y = 0; G.bezruch = G.predkosc < .15 ? G.bezruch + dt : 0;
    const m = Math.min(1, G.predkosc / .8), w = G.wLanie, cel = m * (G.kuca ? .1 : G.bieg ? .8 + .2 * w : .3 + .3 * w); podb *= Math.exp(-dt); if (podb < .005) podb = 0; hal = cel > hal ? cel : ku(hal, cel, dt, .3); if (hal < .005) hal = 0; G.halas = Math.max(hal, podb);
    faza += G.predkosc * dt / (2 * (G.kuca ? .55 : G.predkosc > 3 ? 1.12 : .72) * (1 - .25 * w)); const nr = Math.floor(faza * 2);
    if (nr !== pol) { pol = nr; ileCel = 1 + .32 * (Math.random() - .5); if (G.predkosc > .3) zd.emit('krok', { podloga: sw?.podloga?.(poz.x, poz.z) || 'ziemia', bieg: G.bieg, kuca: G.kuca }); } }

  /** Oko: kamera_ruch.js ze strzelnicy. q = 0 to stopa na ziemi, oko najniżej; druga harmoniczna: dół ostry, góra płaska. */
  function oczy(dt) {
    t += dt; kk = ku(kk, G.kuca ? 1 : 0, dt, .11);
    if (patrzy) { const P = patrzy; P.t += dt; w1.copy(P.v).sub(kamera.position); const k = gl(P.t / P.czas); G.yaw = P.y0 + kat(Math.atan2(-w1.x, -w1.z) - P.y0) * k; G.pitch = P.p0 + (Math.atan2(w1.y, Math.hypot(w1.x, w1.z)) - P.p0) * k; if (P.t >= P.czas) patrzy = null; }
    const v = G.predkosc, cel = Math.max(.12 * Math.min(1, v / CHOD), gl((v - CHOD - .1) / 1.8)) * (1 - .6 * kk); sila = ku(sila, cel, dt, cel > sila ? .15 : .09); ile = ku(ile, ileCel, dt, .07);
    const f = faza * 2 * Math.PI, q = 2 * f, A = Math.min(1, v / CHOD) * (.007 + .005 * gl((v - CHOD) / 2)), h = -Math.cos(q) - .22 * Math.cos(2 * q) + .18 * Math.sin(2 * q), kiw = Math.exp(2 * (Math.cos(q - .32 * Math.PI) - 1)) - .31, zm = 1 - G.kondycja;
    const y = A * -Math.cos(q) + sila * .014 * h * ile, x = Math.sin(f) * (A * .6 + sila * .007), od = Math.sin(t * (1.5 + 3 * zm)) * (.0025 + .009 * zm);   // oddech, mocniejszy po biegu
    let dp = -(y + sila * .014 * h * ile) / 9 - sila * .55 * ST * kiw * ile + od * .12, dy = (x + Math.sin(f) * sila * .007) / 9, dr = -sila * .7 * ST * Math.sin(f - .3), dx = x, dyy = y + od;
    if (drg > 0) { drg = Math.max(0, drg - dt); const a = drgSila * (drg / drgCzas) ** 2, n = (k, o) => Math.sin(t * k + o) * .6 + Math.sin(t * k * 1.73 + o * 3) * .4; dp += a * .035 * n(61, 1); dy += a * .03 * n(53, 2); dr += a * .045 * n(47, 4); dx += a * .03 * n(43, 5); dyy += a * .03 * n(59, 6); }
    const c = Math.cos(G.yaw), s = Math.sin(G.yaw); kamera.position.set(poz.x + dx * c, poz.y + (G.wysOka ?? OKO - (OKO - OKO_KUC) * kk) + dyy, poz.z - dx * s); kamera.rotation.set(G.pitch + dp, G.yaw + dy, dr); kamera.updateMatrixWorld(); }

  function swiec(dt) {
    const L = latarka; L.bateria = L.wl ? Math.max(0, L.bateria - dt / 540) : Math.min(1, L.bateria + dt / 420); if (L.wl && !L.bateria) L.przelacz(false);
    mrug = Math.max(0, mrug - dt); if ((mrugDo -= dt) <= 0) { const slaba = L.bateria < .15, czesto = mrug > 0; ciemno = !ciemno && (czesto || slaba); mrugDo = czesto ? .03 + Math.random() * .11 : ciemno ? .04 + Math.random() * .12 : slaba ? .3 + Math.random() * 2.2 * (.3 + L.bateria * 5) : .1; }
    jasnosc = L.wl ? (ciemno ? .06 : ku(jasnosc, 1, dt, .03)) : 0; S.intensity = MOC * jasnosc * (.45 + .55 * gl(L.bateria / .2)) * (1 + .025 * Math.sin(t * 13) * Math.sin(t * 7.3)); S.shadow.autoUpdate = L.wl;   // zgaszona nie rysuje mapy cienia
    if (nowaLatarka) { qL.copy(kamera.quaternion); nowaLatarka = false; } else qL.slerp(kamera.quaternion, 1 - Math.exp(-dt / .075));
    S.position.copy(w1.set(.17, -.2, -.12).applyQuaternion(kamera.quaternion)).add(kamera.position);
    kier.set(.003 * Math.sin(t * 2.1) + .0015 * Math.sin(t * 9.7) - .012, .003 * Math.sin(t * 1.7 + 1) + .0015 * Math.sin(t * 11.3) + .012, -1).applyQuaternion(qL); S.target.position.copy(S.position).addScaledVector(kier, 10); S.target.updateMatrixWorld(); }

  function krok(dt) { ruch(dt); oczy(dt); swiec(dt); }
  oczy(0); return G;
}
