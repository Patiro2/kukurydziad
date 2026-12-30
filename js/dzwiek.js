// Dźwięk: próbki z zasoby/dzwieki (narzedzia/dzwieki.py), synteza WebAudio tam, gdzie nie ma nagrań, i miks. Umowa: ../SPOILERY.md
const U = 'zasoby/dzwieki/', SR = 48000, los = (a, b) => a + Math.random() * (b - a), ogr = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// głośność i odległość pełnej głośności (m); reszta: 1 i 3
const MIKS = { 'krok-ziemia': .5, 'krok-droga': .5, 'krok-drewno': .55, 'krok-lan': .45, 'lan-szelest': .6, 'dziad-krok': 1, 'dziad-oddech': .9, 'dziad-krzyk': 1.1, szept: 1, klik: .4, latarka: .5, papier: .6, zdrapka: .7, pila: .8, wibracja: .35, 'szum-radia': .3, oddech: .35, serce: .55, wrony: .7, huk1: 1.5, huk2: 1.5, huk3: 1.5, 'drzwi-trzask': 1.1, pozytywka: .3, dron: .6, silnik: .7, klakson: .8, 'studnia-kapie': .6, sztucce: .6 };
const ZASIEG = { klakson: 16, silnik: 8, huk1: 12, huk2: 12, huk3: 12, 'dziad-krzyk': 9, pozytywka: 5, 'drzwi-trzask': 8, deska: 6, 'trzask-galaz': 6, pukanie: 5, wrony: 8 }, zasieg = n => ZASIEG[n] ?? (n.startsWith('glos-') ? 5 : 3);

/* ---------- synteza: każdy przepis dostaje własny OfflineAudioContext i kończy się buforem ---------- */
const szum = (c, dl) => { const b = c.createBuffer(1, dl * SR, SR), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return new AudioBufferSourceNode(c, { buffer: b, loop: true }); };
const obw = (c, ...p) => { const g = new GainNode(c, { gain: 0 }); g.gain.setValueAtTime(p[0][1], p[0][0]); for (const [t, v] of p.slice(1)) v > .0005 ? g.gain.exponentialRampToValueAtTime(v, t) : g.gain.linearRampToValueAtTime(0, t); return g; };
const lacz = (...w) => w.reduce((a, b) => a.connect(b));
const ton = (c, typ, f, f2, t0, t1, g, wy = c.destination, filtr) => { const o = new OscillatorNode(c, { type: typ, frequency: f }); o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f2, t1); lacz(o, ...(filtr ? [filtr] : []), g, wy); o.start(t0); o.stop(t1 + .01); };
const filtr = (c, type, frequency, Q = .7) => new BiquadFilterNode(c, { type, frequency, Q });
const przester = (c, k) => new WaveShaperNode(c, { curve: Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * k)), oversample: '4x' });
// huk: uderzenie w dole + klaster smyczków + szum; f = najwyższy głos, zjazd = dokąd ślizgają się tony
const huk = (f, zjazd, dl) => [dl, c => {
  const w = lacz(new GainNode(c, { gain: .5 }), przester(c, 1.6)); w.connect(c.destination); const we = new GainNode(c, { gain: .5 }); we.connect(przester(c, 1.6)).connect(c.destination);
  ton(c, 'sine', 130, 34, .002, 1.1, obw(c, [.002, .001], [.008, 1.1], [1.1, 0]), we);
  const s = szum(c, dl); lacz(s, filtr(c, 'bandpass', 1500, .4), obw(c, [0, .001], [.004, 1.4], [.09, .25], [dl * .7, 0]), we); s.start();
  for (let i = 0; i < 9; i++) { const p = f * 2 ** (-i * 1.07 / 12 - (i % 3) * .5) * los(.99, 1.01); ton(c, 'sawtooth', p, p * zjazd * los(.97, 1.03), .003, dl - .02, obw(c, [.003, .001], [.012, .2], [dl * .35, .1], [dl - .02, 0]), we, filtr(c, 'highpass', 500 + 90 * i)); } }];
// Stary niedźwiedź mocno śpi (z pamięci; półtony od c², długość w ósemkach). Podmiana melodii = tylko ta tablica
const MELODIA = [[7, 1], [7, 1], [4, 1], [4, 1], [7, 1], [7, 1], [4, 2], [7, 1], [7, 1], [4, 1], [4, 1], [7, 1], [7, 1], [4, 2], [5, 1], [5, 1], [2, 1], [5, 1], [5, 1], [2, 2], [5, 1], [5, 1], [2, 1], [5, 1], [5, 1], [2, 2], [7, 1], [7, 1], [4, 1], [4, 1], [7, 1], [7, 1], [0, 3]];
const SYNTEZA = {
  huk1: huk(2300, .94, 2.6), huk2: huk(1500, 1.5, 2.2), huk3: huk(3100, .6, 3),
  serce: [.7, c => { for (const [t, g, f] of [[.005, 1, 72], [.27, .7, 88]]) { ton(c, 'sine', f, 38, t, t + .2, obw(c, [t, .001], [t + .018, .8 * g], [t + .2, 0])); ton(c, 'triangle', f * 2.1, 80, t, t + .07, obw(c, [t, .001], [t + .01, .25 * g], [t + .07, 0])); } }],
  'studnia-kapie': [1.3, c => { const f = los(750, 1100); for (let j = 0; j < 6; j++) { const t = .003 + j * .13 + (j ? los(0, .02) : 0), g = .7 * .5 ** j; ton(c, 'sine', f, f * 1.9, t, t + .055, obw(c, [t, .001], [t + .004, g], [t + .055, 0]), c.destination, filtr(c, 'lowpass', 5000 / (j + 1))); } }, 3],
  klakson: [1.1, c => { const w = lacz(przester(c, 2), filtr(c, 'bandpass', 900, .5), obw(c, [.005, .01], [.04, .8], [.95, .7], [1.09, 0])); w.connect(c.destination); const we = new GainNode(c, { gain: .3 }); we.connect(przester(c, 2)).connect(filtr(c, 'peaking', 1100, 1)).connect(obw(c, [.005, .01], [.04, .5], [.95, .45], [1.09, 0])).connect(c.destination); for (const f of [392, 394.5, 495]) ton(c, 'sawtooth', f * .97, f, .005, 1.09, new GainNode(c, { gain: .6 }), we); }],
  // Maluch na wolnych obrotach: nierówne wybuchy dwóch cylindrów (powtarza się co 2 s bez szwu)
  silnik: [2, c => { const r = c.createBuffer(1, 2 * SR, SR), d = r.getChannelData(0); for (let n = 0; n < 52; n++) { const t = Math.floor(n / 52 * 2 * SR + (n % 2) * 260), g = n % 2 ? .75 : 1; for (let i = 0; i < 5200; i++) d[(t + i) % d.length] += g * (.9 + .1 * Math.sin(n * 7)) * Math.exp(-i / 700) * (Math.sin(i / SR * 6.283 * 82) + .45 * Math.sin(i / SR * 6.283 * 233 + n) + .35 * (Math.random() * 2 - 1)); } const s = new AudioBufferSourceNode(c, { buffer: r }); lacz(s, new GainNode(c, { gain: .45 }), c.destination); s.start(); }],
  // szum między stacjami: dwa pasma, zaniki i trzaski
  'szum-radia': [4, c => { const s = szum(c, 4), g = new GainNode(c, { gain: .5 }); g.gain.setValueCurveAtTime(Float32Array.from({ length: 81 }, (_, i) => i % 80 ? .35 + .3 * Math.random() : .5), 0, 4); lacz(s, filtr(c, 'bandpass', 1700, .8), g, c.destination); s.start(); for (let i = 0; i < 14; i++) { const t = los(.05, 3.8), z = szum(c, .1); lacz(z, filtr(c, 'highpass', 1500), obw(c, [t, .001], [t + .001, los(.2, .7)], [t + los(.005, .03), 0]), c.destination); z.start(t); z.stop(t + .05); } const f = new OscillatorNode(c, { frequency: 750 }); f.frequency.setValueCurveAtTime(new Float32Array([750, 1300, 900, 1900, 750]), 0, 4); lacz(f, new GainNode(c, { gain: .025 }), c.destination); f.start(); }],
  // dron w pętli: całkowite liczby okresów na 8 s, więc bez szwu
  dron: [8, c => { for (const [f, g] of [[41, .35], [41.5, .3], [61.5, .2], [65.125, .12], [87, .07]]) { const o = new OscillatorNode(c, { frequency: f, type: f < 60 ? 'triangle' : 'sine' }); lacz(o, new GainNode(c, { gain: g }), c.destination); o.start(); } }],
  // pozytywka: blaszki, każda trochę inaczej rozstrojona, sprężyna zwalnia do ok. 55% tempa
  pozytywka: [22, c => { let t = .02; const stroj = {}; MELODIA.forEach(([n, d], i) => { const r = stroj[n] ??= los(-28, 28), f = 1046.5 * 2 ** ((n + r / 100) / 12); for (const [k, g, dl] of [[1, .34, 1.6], [3.93, .1, .5], [9.2, .05, .12], [.5, .07, .9]]) ton(c, 'sine', f * k, f * k * .9995, t, t + dl, obw(c, [t, .001], [t + .003, g], [t + dl, 0])); t += d * .27 * (1 + .85 * (i / MELODIA.length) ** 2) * los(.97, 1.04); }); }],
};
/** Cykanie jednego owada: serie 3–5 drgnięć pokrywek co ok. 30 ms, z przerwami; własny strój, tempo i pomyłki. */
function owad(ac) {
  const dl = los(4, 7), b = ac.createBuffer(1, dl * SR, SR), d = b.getChannelData(0), f = los(3700, 5100), okres = los(.42, 1.05), ile = 3 + Math.floor(Math.random() * 3), co = los(.024, .036);
  for (let t = .03; t < dl - .3; t += okres * los(.93, 1.08)) { if (Math.random() < .06) continue;
    for (let k = 0; k < ile; k++) { const p = Math.floor((t + k * co) * SR), n = Math.floor(co * .68 * SR), a = .5 + .5 * k / ile; for (let i = 0; i < n; i++) { const x = i / n, faza = 6.2832 * f * (i / SR) * (1 - .012 * x); d[p + i] += a * Math.sin(Math.PI * x) ** 1.3 * (Math.sin(faza) + .14 * Math.sin(2 * faza)) * (.85 + .15 * Math.sin(i / SR * 6.2832 * 190)); } } }
  return b;
}

/** Tor końcowy: kompresor (z odjętym jego własnym podbiciem) i miękki ogranicznik, który nie przepuści więcej niż 0,85 (−1,4 dBFS). */
export function limiter(ac, wyj) {
  const k = new DynamicsCompressorNode(ac, { threshold: -4, knee: 0, ratio: 20, attack: .001, release: .2 }), sr = 10 ** (-4 / 20 * (1 - 1 / 20)), cof = new GainNode(ac, { gain: sr ** .6 });
  const g = new WaveShaperNode(ac, { curve: Float32Array.from({ length: 4097 }, (_, i) => { const x = i / 2048 - 1, a = Math.abs(x); return Math.sign(x) * (a < .6 ? a : .6 + .25 * Math.tanh((a - .6) / .25)); }) });
  k.connect(cof).connect(g).connect(wyj); return k;
}

export default async function (ctx) {
  const ac = new AudioContext({ sampleRate: SR, latencyHint: 'interactive' }), { zd } = ctx, proby = {}, ostatnia = {}, brak = new Set(), zywe = new Set(), P = ctx.kamera.position, V = new ctx.THREE.Vector3(), W = new ctx.THREE.Vector3();
  const glosnoscG = new GainNode(ac, { gain: .8 }); glosnoscG.connect(ac.destination); const suma = limiter(ac, glosnoscG), tlo = new GainNode(ac); tlo.connect(suma);
  // pogłos: otwarte pole (skraj lasu ze strzelnicy, przód i tył jako lewo i prawo) i suchy, drewniany w szopie
  const doPogl = new GainNode(ac), pole = new GainNode(ac, { gain: .5 }), szopa = new GainNode(ac, { gain: 0 }); doPogl.connect(pole); doPogl.connect(szopa);
  const odp = (dl, f) => { const b = ac.createBuffer(2, dl * SR, SR); for (const k of [0, 1]) f(b.getChannelData(k), k); return b; };
  const splot = (b, z) => { const c = new ConvolverNode(ac, { buffer: b }); z.connect(c).connect(suma); };
  splot(odp(1.5, (d, k) => { let y = 0; for (let i = 0; i < d.length; i++) { const t = i / SR; y += (Math.random() * 2 - 1 - y) * (.32 * Math.exp(-t * 2.4)); d[i] = y * Math.exp(-t * 4.2) * ogr((t - .02) * 12); } for (const [t, g] of [[.11, 2.2], [.19, 1.6], [.31, 1.3], [.47, .8]]) for (let i = 0; i < 700; i++) d[Math.floor((t + k * .013) * SR) + i] += (Math.random() - .5) * g * .3 * Math.exp(-i / 160); }), pole);
  splot(odp(.42, (d, k) => { let y = 0; for (let i = 0; i < d.length; i++) { const t = i / SR; y += (Math.random() * 2 - 1 - y) * .42; d[i] = y * Math.exp(-t * 16) * .7; } for (const m of [8, 10, 12.8, 16, 5.5]) d[Math.floor((m + k * .7) / 343 * SR)] += .9 * 6 / m; }), szopa);

  // ---- wczytanie próbek i synteza (raz, przy starcie)
  const lista = await fetch(U + 'lista.json').then(r => r.json()).catch(() => ({}));
  await Promise.all([...Object.entries(lista).flatMap(([n, ile]) => Array.from({ length: ile }, async (_, i) => { try { const b = await ac.decodeAudioData(await (await fetch(`${U}${n}_${i + 1}.ogg`)).arrayBuffer()); (proby[n] ??= [])[i] = b; } catch (e) { console.error('dźwięk', n, i + 1, e); } })),
    ...Object.entries(SYNTEZA).flatMap(([n, [dl, f, ile = 1]]) => Array.from({ length: ile }, async (_, i) => { const c = new OfflineAudioContext(1, dl * SR, SR); f(c); (proby[n] ??= [])[i] = await c.startRendering(); }))]);
  for (const n in proby) proby[n] = proby[n].filter(Boolean);

  const wybierz = n => { const p = proby[n]; if (!p?.length) { if (!brak.has(n)) console.warn('brak dźwięku:', n); brak.add(n); return; } let i = Math.floor(Math.random() * p.length); if (p.length > 1 && i === ostatnia[n]) i = (i + 1) % p.length; ostatnia[n] = i; return p[i]; };
  const xyz = v => v && (v.isObject3D ? v.getWorldPosition(new ctx.THREE.Vector3()) : { x: v.x, y: v.y ?? 1.2, z: v.z });
  /** Wspólny tor jednego dźwięku. poz: wektor (kopiowany) albo Object3D (dźwięk za nim chodzi). */
  function tor(n, { poz, glos = 1 } = {}, cel = suma) {
    const g = new GainNode(ac, { gain: glos * (MIKS[n] ?? 1) }), h = { g, m: MIKS[n] ?? 1, cel: poz?.isObject3D ? poz : null };
    if (poz) { h.p = xyz(poz); h.ref = zasieg(n); h.lp = filtr(ac, 'lowpass', 18000); h.pan = new PannerNode(ac, { panningModel: 'HRTF', distanceModel: 'inverse', refDistance: h.ref, rolloffFactor: 1.25, maxDistance: 250, positionX: h.p.x, positionY: h.p.y, positionZ: h.p.z }); h.pog = new GainNode(ac, { gain: .3 }); g.connect(h.lp).connect(h.pan).connect(cel); h.lp.connect(h.pog).connect(doPogl); odleglosc(h, true); }
    else { g.connect(cel); if (/^(krok|pila|drzwi|deska|dziad|huk|lan)/.test(n)) { h.pog = new GainNode(ac, { gain: .16 }); g.connect(h.pog).connect(doPogl); } }
    zywe.add(h); return h;
  }
  const ust = (p, v, s = .05, od = false) => od ? p.value = v : p.setTargetAtTime(v, ac.currentTime, s);
  function odleglosc(h, od) {
    if (h.cel) h.cel.getWorldPosition(W), h.p.x = W.x, h.p.y = W.y, h.p.z = W.z;
    const d = Math.hypot(h.p.x - V.x, h.p.y - V.y, h.p.z - V.z); if (h.cel) { ust(h.pan.positionX, h.p.x); ust(h.pan.positionY, h.p.y); ust(h.pan.positionZ, h.p.z); }
    ust(h.lp.frequency, Math.max(500, 18000 * Math.exp(-d / (9 + 5 * h.ref))), .08, od); ust(h.pog.gain, .35 * Math.sqrt(h.ref / Math.max(d, h.ref)) * ogr(1.6 - d / 90), .08, od);
  }
  const zdejmij = h => { zywe.delete(h); for (const w of [h.g, h.lp, h.pan, h.pog]) w?.disconnect(); };
  const przesun = h => v => { if (!h.pan) return; h.cel = v.isObject3D ? v : null; Object.assign(h.p, xyz(v)); ust(h.pan.positionX, h.p.x); ust(h.pan.positionY, h.p.y); ust(h.pan.positionZ, h.p.z); };
  const PUSTY = { stop() {}, glos() {}, poz() {}, dlugosc: 0 };
  function graj(n, { poz, glos, tempo = 1, opoznienie = 0 } = {}, cel) {
    const b = wybierz(n); if (!b || (ruszylo && ctx.pauza && ac.state !== 'running')) return PUSTY; const h = tor(n, { poz, glos }, cel), jeden = n.startsWith('glos-') || proby[n].length === 1;
    const s = new AudioBufferSourceNode(ac, { buffer: b, playbackRate: tempo * (jeden ? 1 : los(.94, 1.06)) }); s.connect(h.g); s.onended = () => zdejmij(h); s.start(ac.currentTime + opoznienie);
    if (/^(huk|dziad-krzyk)/.test(n)) { const t = ac.currentTime + opoznienie, a = tlo.gain; a.cancelScheduledValues(t); a.setTargetAtTime(.2, t, .02); a.setTargetAtTime(1, t + 2.2, 1.2); }   // tło robi miejsce na huk
    return { dlugosc: b.duration / s.playbackRate.value, poz: przesun(h), glos: (v, sek = .1) => ust(h.g.gain, v * h.m, sek / 3), stop(sek = .05) { ust(h.g.gain, 0, sek / 4); try { s.stop(ac.currentTime + sek + .02); } catch {} } };
  }
  /** Pętla: nagranie z zakładką albo bufor bez szwu; pozostałe nazwy powtarzają się odmianami. */
  function petla(n, { poz, glos = 1 } = {}) {
    if (n === 'swierszcze' || n === 'wiatr') { loza[n] = glos; return { ...PUSTY, glos: v => { loza[n] = v; }, stop: () => { loza[n] = 0; } }; }   // grają same; uchwyt tylko je ścisza
    const ciagla = proby[n + '-petla'], h0 = ciagla || ['silnik', 'dron', 'szum-radia'].includes(n);
    if (!h0) { let trwa = true, u = PUSTY, v0 = glos, p0 = poz; const dalej = () => { if (!trwa) return; u = graj(n, { poz: p0, glos: v0 }); id = setTimeout(dalej, Math.max(120, u.dlugosc * 1000 * (n === 'pila' ? .97 : 1) + (n === 'studnia-kapie' ? los(600, 3000) : n === 'sztucce' ? los(300, 2500) : n === 'serce' ? 180 : n === 'klakson' ? 700 : 0))); }; let id; dalej();
      return { glos: (v, s) => { v0 = v; u.glos(v, s); }, poz: p => { p0 = p; u.poz(p); }, stop: s => { trwa = false; clearTimeout(id); u.stop(s); } }; }
    const b = wybierz(ciagla ? n + '-petla' : n); if (!b) return PUSTY; const z = ciagla ? .1 : 0, h = tor(n, { poz, glos: 0 }), s = new AudioBufferSourceNode(ac, { buffer: b, loop: true, loopStart: z, loopEnd: b.duration - z }); s.connect(h.g); s.onended = () => zdejmij(h); s.start(0, z + Math.random() * (b.duration - 2 * z)); ust(h.g.gain, glos * h.m, .1);
    return { glos: (v, sek = .3) => ust(h.g.gain, v * h.m, sek / 3), poz: przesun(h), stop(sek = .3) { ust(h.g.gain, 0, sek / 4); try { s.stop(ac.currentTime + sek + .02); } catch {} } };
  }

  // ---- tło grające samo: świerszcze, wiatr z liśćmi, łan pod nogami, dron i smyczki
  const loza = { swierszcze: 1, wiatr: 1 }; let ruszylo = false, milczy = false, cel = 0, nap = 0, serceZa = 0, oddechZa = 0, daleko = 20, owady = [], lozka, struny;
  const lozko = (n, ...f) => { const b = proby[n][0], s = new AudioBufferSourceNode(ac, { buffer: b, loop: true, loopStart: .1, loopEnd: b.duration - .1 }), g = new GainNode(ac, { gain: 0 }); lacz(s, ...f, g, tlo); s.start(0, .1 + Math.random() * (b.duration - .3)); return g.gain; };
  function start() {
    ac.resume(); loza.swierszcze = loza.wiatr = 1; if (ruszylo) return; ruszylo = true;
    try { lozka = { wiatr: lozko('wiatr-petla', filtr(ac, 'lowpass', 1100)), liscie: lozko('lan-szelest-petla', filtr(ac, 'lowpass', 2400)), lan: lozko('lan-szelest-petla'), bieg: lozko('lan-bieg-petla') }; } catch (e) { console.error('tło dźwięku', e); }
    for (let i = 0; i < 14; i++) { const s = new AudioBufferSourceNode(ac, { buffer: owad(ac), loop: true }), g = new GainNode(ac, { gain: 0 }), pan = new PannerNode(ac, { panningModel: 'HRTF', refDistance: 4, rolloffFactor: .9 }), o = { g, pan, sila: los(.14, .26), x: 1e9, z: 0, k: i * 2.4 }; s.connect(g).connect(pan).connect(tlo); s.start(0, Math.random() * 3); owady.push(o); }
    // smyczki przy mostku: 9 rozstrojonych pił przez wysokie pasmo z drżącą głośnością, pod spodem dron i niskie tętno
    const wy = new GainNode(ac, { gain: 0 }), most = filtr(ac, 'bandpass', 2600, .5), dol = new GainNode(ac, { gain: 0 }), tetno = new GainNode(ac, { gain: .55 }); lacz(most, filtr(ac, 'highpass', 600), wy, suma); wy.connect(new GainNode(ac, { gain: .3 })).connect(doPogl);
    const d = new AudioBufferSourceNode(ac, { buffer: proby.dron[0], loop: true }), lfo = new OscillatorNode(ac, { frequency: .9 }); lacz(d, tetno, dol, suma); lfo.connect(new GainNode(ac, { gain: .4 })).connect(tetno.gain); d.start(); lfo.start();
    struny = { wy: wy.gain, dol: dol.gain, lfo: lfo.frequency, most: most.frequency, g: [0, 1, 2, 11, 12, 13.5, 18, 19, 25].map((p, i) => { const o = new OscillatorNode(ac, { type: 'sawtooth', frequency: 311 }), g = new GainNode(ac, { gain: 0 }); lacz(o, g, new StereoPannerNode(ac, { pan: (i % 3 - 1) * .7 }), most); o.start(); return { o: o.frequency, g: g.gain, p, f: Math.random() * 9 }; }) };
  }
  /** Świerszcze milkną po kolei w ok. 1,5 s, wracają pojedynczo przez kilkanaście sekund. */
  function cisza(b) { b = !!b; if (b === milczy) return; milczy = b; owady.map(o => [Math.random(), o]).sort((a, c) => a[0] - c[0]).forEach(([, o], i) => { o.zmiana = b ? i * .1 + los(0, .08) : 1.2 + i * .75 + los(0, .6); o.cel = b ? 0 : 1; }); }
  zd.on('graj', start); zd.on('swierszcze', d => cisza(d.milkna));
  zd.on('pauza', () => setTimeout(() => { if (ruszylo) ctx.pauza ? ac.suspend() : ac.resume(); }));
  zd.on('krok', ({ podloga = 'ziemia', bieg, kuca }) => graj('krok-' + podloga, { glos: (bieg ? 1.15 : kuca ? .32 : .7) * los(.85, 1.1), tempo: bieg ? 1.06 : 1 }));

  let co = 0;
  function krok(dt) {
    if (!ruszylo) return; if (ac.state === 'suspended' && !ctx.pauza) ac.resume();
    if (!ctx.recznie && ctx.pauza) return; ctx.kamera.getWorldPosition(V); const s = ac.listener, m = ctx.kamera.matrixWorld.elements, t = ac.currentTime + .02;
    for (const [n, v] of [['positionX', V.x], ['positionY', V.y], ['positionZ', V.z], ['forwardX', -m[8]], ['forwardY', -m[9]], ['forwardZ', -m[10]], ['upX', m[4]], ['upY', m[5]], ['upZ', m[6]]]) s[n].setTargetAtTime(v, t, .012);
    nap += (cel - nap) * Math.min(1, dt * (cel > nap ? 1.2 : .5));
    for (const o of owady) if (o.zmiana > 0 && (o.zmiana -= dt) <= 0) ust(o.g.gain, o.cel * o.sila * loza.swierszcze, o.cel ? .5 : .03), o.gra = o.cel;
    const G = ctx.gracz ?? {}, D = ctx.postacie?.dziad, bieg = G.bieg && +G.predkosc > .5, C = ctx.czas;
    const dD = D && typeof D.dystans === 'number' && !['pal', 'ukryty', 'scena'].includes(D.stan) ? D.dystans : 99;
    // serce i oddech
    const strach = ogr((22 - dD) / 19), zmecz = ogr((.65 - (G.kondycja ?? 1)) / .55);
    if ((serceZa -= dt) <= 0) { const w = Math.max(strach, zmecz * .5); serceZa = w > .03 ? 1.05 - .55 * w : .3; if (w > .03) graj('serce', { glos: .15 + .85 * w }); }
    if ((oddechZa -= dt) <= 0) { const w = Math.max(zmecz, ogr((11 - dD) / 9) * .55); oddechZa = w > .06 ? 2.5 - 1.15 * w : .4; if (w > .06) graj('oddech', { glos: .25 + .85 * w, tempo: .92 + .3 * w }); }
    // rzadki szelest gdzieś w łanie, żeby gracz sam się straszył
    if ((daleko -= dt) <= 0) { daleko = los(28, 70); const a = los(0, 6.28), r = los(14, 26); graj(Math.random() < .3 ? 'trzask-galaz' : 'lan-szelest', { poz: { x: V.x + Math.cos(a) * r, y: .8, z: V.z + Math.sin(a) * r }, glos: .7 }); }
    if ((co -= dt) > 0) return; co = .06;   // reszta wystarczy ok. 16 razy na sekundę
    for (const h of zywe) if (h.pan) odleglosc(h);
    for (const o of owady) { if (Math.hypot(o.x - V.x, o.z - V.z) > 38) { const a = o.k + los(-.3, .3), r = los(6, 30); o.x = V.x + Math.cos(a) * r; o.z = V.z + Math.sin(a) * r; o.pan.positionX.value = o.x; o.pan.positionY.value = los(.1, .7); o.pan.positionZ.value = o.z; } if (o.gra === undefined) o.gra = milczy ? 0 : 1, o.zmiana ??= 0, ust(o.g.gain, o.gra * o.sila * loza.swierszcze, .8); else if (!(o.zmiana > 0)) ust(o.g.gain, o.gra * o.sila * loza.swierszcze, .05); }
    const S = ctx.swiat?.MIEJSCA?.stodola, wSzopie = S ? ogr((S.r - Math.hypot(V.x - S.x, V.z - S.z)) / 4) : 0; ust(pole.gain, .5 * (1 - wSzopie), .1); ust(szopa.gain, .55 * wSzopie, .1);
    if (lozka) { const fala = (.5 + .28 * Math.sin(C * .21) + .22 * Math.sin(C * .083 + 2) + .12 * Math.sin(C * .57 + 1)) * (.45 + .75 * (ctx.swiat?.wiatr ?? .4)) * loza.wiatr * (1 - .6 * wSzopie), ruch = ogr((+G.predkosc || 0) / 4.5) * ogr(+G.wLanie || 0);
      ust(lozka.wiatr, .32 * fala, .4); ust(lozka.liscie, .16 * fala * fala, .4); ust(lozka.lan, bieg ? .2 * ruch : .6 * Math.sqrt(ruch) * (G.kuca ? .5 : 1), .07); ust(lozka.bieg, bieg ? .75 * ruch : 0, .07); }
    const n = nap; ust(struny.dol, .32 * ogr(n * 1.4), .3); ust(struny.lfo, .85 + .9 * n, .5); ust(struny.wy, .55 * ogr((n - .12) / .88) ** 1.6, .15); ust(struny.most, 1700 + 1900 * n, .4);
    struny.g.forEach((x, i) => { const w = ogr(n * 11 - i), sl = Math.sin(C * (.13 + .021 * i) + x.f * 7) * (.4 + 2.6 * n) + n * n * 5; ust(x.o, 311 * 2 ** ((x.p + sl) / 12), .1); ust(x.g, w * .16 * (.55 + .45 * Math.random()), .035); });   // drżenie smyczka = losowa siła co 60 ms
  }
  return { krok, start, graj, petla, cisza, napiecie: v => { cel = ogr(+v || 0); }, glosnosc: v => ust(glosnoscG.gain, ogr(+v || 0), .03), ac, suma, wyjscie: glosnoscG, proby };
}
