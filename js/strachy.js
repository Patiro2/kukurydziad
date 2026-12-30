// Reżyser strachu: spokój 60–120 s, narastanie, uderzenie albo celowy brak uderzenia. Umowa: ../SPOILERY.md
export default async function (ctx) {
  const { THREE, zd } = ctx, V = (x, y, z) => new THREE.Vector3(x, y, z), los = (a, b) => a + Math.random() * (b - a), graj = (n, o) => ctx.dzwiek?.graj?.(n, o);
  const g = () => ctx.gracz, sc = (x, z) => ctx.swiat?.naSciezce?.(x, z), odl = p => Math.hypot(p.x - g().poz.x, p.z - g().poz.z), doGracza = p => Math.atan2(g().poz.x - p.x, g().poz.z - p.z);
  const strach = (x, z, ry, o) => ctx.postacie?.strach?.(x, z, ry, o), widac = (p, y = 1.4, st = 32) => !!g().widzi?.(V(p.x, y, p.z), st);
  /** Czy między graczem a punktem jest sama ścieżka (łan zasłania). */
  const czysto = p => { const d = odl(p), a = g().poz; for (let s = 1; s < d; s += .7) if (!sc(a.x + (p.x - a.x) * s / d, a.z + (p.z - a.z) * s / d)) return false; return true; };
  const sceny = [], za = []; // za: opóźnione zdarzenia w czasie gry
  const potem = (s, f) => za.push({ t: ctx.czas + s, f });
  /** Rzecz znika w chwili mrugnięcia latarki. */
  const zniknij = (...s) => { g().latarka?.mrugaj?.(.3); graj('latarka', { glos: .3 }); potem(.12, () => s.forEach(a => a?.usun?.())); };

  // ——— huki: najwyżej 5 oskryptowanych w grze, nigdy dwa w 90 s; w łagodnym trybie bez huku i błysku
  let ostHuk = -999; const S = {
    ileHukow: 0,
    huk(poz, { zawsze = false } = {}) { // złapanie jest zawsze, ale też przesuwa odliczanie
      const l = ctx.stan.lagodnie, wolno = zawsze || (S.ileHukow < 5 && ctx.czas - ostHuk > 90); if (wolno && !zawsze) S.ileHukow++;
      if (!wolno || l) { graj('szept', { poz, glos: .8 }); blysk = l ? 0 : .3; return false; }
      ostHuk = ctx.czas; graj(['huk1', 'huk2', 'huk3'][Math.floor(Math.random() * 3)], { glos: 1 }); g().wstrzasnij?.(.8, .6); blysk = 1; return true;
    },
    /** Celowo spokojna chwila: reżyser nic nie robi przez tyle sekund. */
    spokoj(s) { doNast = Math.max(doNast, s); },
    potem, strach, zniknij, dolicz() { for (const k of [...sceny]) k.sprzataj?.(); sceny.length = 0; },
  };
  let blysk = 0, doNast = 50, faza = 'spokoj', t = 0, prog = 0, nap = 0;

  // ——— licznik prawdziwych zachowań: ile razy gracz się obejrzał
  let przodem = null, obrocony = false; const kat = a => Math.atan2(Math.sin(a), Math.cos(a));
  function licz(dt) {
    const s = ctx.stan, G = g(); s.obejrzenia ??= 0; przodem ??= G.yaw; const r = Math.abs(kat(G.yaw - przodem));
    if (r > 2.1 && !obrocony) { obrocony = true; s.obejrzenia++; } if (r < .9) obrocony = false;
    przodem = kat(przodem + kat(G.yaw - przodem) * (1 - Math.exp(-dt / (G.predkosc > .5 ? 1.5 : 6)))); if (r > 2.1) return; }

  // ——— strachy psychologiczne; start zwraca scenę {krok(dt) → true = koniec, sprzataj} albo null, gdy tu się nie da
  const SPIS = {
    szelest: { ile: 3, start() { // idzie obok gracza w łanie i staje chwilę po nim
      const G = g(), str = Math.random() < .5 ? 1 : -1, poz = V(0, .8, 0); let p = null, cz = los(12, 18), stoi = 0; const ustaw = () => poz.set(G.poz.x + Math.cos(G.yaw) * 4.5 * str, .8, G.poz.z - Math.sin(G.yaw) * 4.5 * str);
      return { krok(dt) { cz -= dt; const idzie = G.predkosc > .5; stoi = idzie ? 0 : stoi + dt; if (idzie) ustaw(); if (stoi < 1.1 && cz > 0) { ustaw(); p ??= ctx.dzwiek?.petla?.('lan-szelest', { poz, glos: .7 }); p?.poz?.(poz); ctx.swiat?.ugnij?.(poz.x, poz.z, .7, .8); } else { p?.stop?.(.25); p = null; } return cz < 0; }, sprzataj() { p?.stop?.(.3); } }; } },
    kroki: { ile: 2, start() { let cz = 45, szedl = 0, n = 0; const G = g(); return { krok(dt) { cz -= dt; if (G.predkosc > .5) szedl += dt; else if (szedl > 2.5 && G.bezruch > .45) { szedl = 0; n++; graj('krok-' + (ctx.swiat?.podloga?.(G.poz.x, G.poz.z) || 'ziemia'), { poz: V(G.poz.x + Math.sin(G.yaw) * 2.2, .1, G.poz.z + Math.cos(G.yaw) * 2.2), glos: .9, tempo: .92 }); } return cz < 0 || n > 2; } }; } },
    wrobel: { ile: 1, start() { // na końcu prostej, po mrugnięciu latarki go nie ma
      const G = g(), kx = -Math.sin(G.yaw), kz = -Math.cos(G.yaw); let d = 2; while (d < 27 && sc(G.poz.x + kx * d, G.poz.z + kz * d)) d += .5; if (d < 14) return null; const p = { x: G.poz.x + kx * (d - 1), z: G.poz.z + kz * (d - 1) }; if (widac(p, 1.4, 18) && G.latarka?.wl && d < 20) return null;
      const s = strach(p.x, p.z, doGracza(p)); if (!s) return null; let widzial = 0, cz = 40; return { krok(dt) { cz -= dt; if (widac(p, 1.4, 22) && czysto(p)) widzial += dt; if (widzial > 2.6 || odl(p) < 8 || cz < 0) { zniknij(s); return true; } }, sprzataj() { s.usun(); } }; } },
    blizniaki: { ile: 1, start() { // dwoje dzieci ze słomy za zakrętem
      const G = g(); for (let i = 0; i < 12; i++) { const p = ctx.swiat?.losowyPunkt?.(G.poz.x, G.poz.z, 9, 18); if (!p || czysto(p)) continue; const dx = p.x - G.poz.x, dz = p.z - G.poz.z; if (-dx * Math.sin(G.yaw) - dz * Math.cos(G.yaw) < 0) continue;
        const c = ctx.swiat?.trasa?.(p.x, p.z, G.poz.x, G.poz.z)?.find(q => Math.hypot(q.x - p.x, q.z - p.z) > 3) || G.poz, ry = Math.atan2(c.x - p.x, c.z - p.z), bx = Math.cos(ry) * .3, bz = -Math.sin(ry) * .3;
        const a = strach(p.x - bx, p.z - bz, ry, { dziecko: true }), b = strach(p.x + bx, p.z + bz, ry, { dziecko: true }); if (!a) return null; let widzial = 0, cz = 75;
        return { krok(dt) { cz -= dt; const w = widac(p, .8, 30) && czysto(p); if (w && !widzial) graj('glos-wyliczanka2', { poz: V(p.x, .9, p.z), glos: .5, tempo: 1.12 }); if (w) widzial += dt; if (odl(p) < 4 || (widzial > 1 && !w) || (cz < 0 && !w)) { zniknij(a, b); return true; } }, sprzataj() { a.usun(); b?.usun(); } }; } return null; } },
    zaPlecami: { ile: 2, start() { // stoi na ścieżce, którą przyszedłeś
      const G = g(), sl = ctx.telefon?.slad; if (!sl || sl.length < 30) return null; let dl = 0, i = sl.length - 1; while (i > 0 && dl < 9) { dl += Math.hypot(sl[i].x - sl[i - 1].x, sl[i].z - sl[i - 1].z); i--; } const p = { ...sl[i] }; if (dl < 8 || widac(p, 1.4, 50)) return null;
      const s = strach(p.x, p.z, doGracza(p)); if (!s) return null; let widzial = 0, cz = 60; graj('trzask-galaz', { poz: V(p.x, .3, p.z), glos: .7 }); return { krok(dt) { cz -= dt; const w = widac(p) && odl(p) < 28; if (w) widzial += dt; if ((widzial > .4 && !w) || odl(p) < 3 || (cz < 0 && !w)) { if (w) zniknij(s); else s.usun(); return true; } }, sprzataj() { s.usun(); } }; } },
    naStreamie: { ile: 2, start() { // widać go tylko w telefonie
      if (!ctx.telefon?.otwarty || ctx.telefon.tryb !== 'zywy') return null; const G = g(), a = G.yaw, p = { x: G.poz.x + Math.sin(a) * 1.5 + Math.cos(a) * .8, z: G.poz.z + Math.cos(a) * 1.5 - Math.sin(a) * .8 }, s = strach(p.x, p.z, doGracza(p), { warstwa: 2 }); if (!s) return null; let cz = 0, n = 0;
      return { krok(dt) { cz += dt; if (cz > 1.2 + n * 1.3 && n < 5) { n++; ctx.telefon.losuj('zatoba'); } if (cz > 9 || odl(p) > 5 || !ctx.telefon.otwarty) { s.usun(); ctx.obraz && (ctx.obraz.efekt.zaklocenia = .6); return true; } }, sprzataj() { s.usun(); } }; } },
    latarka: { ile: 2, start() { const L = g().latarka; if (!L?.wl) return null; L.mrugaj?.(.5); let cz = 0, f = 0; return { krok(dt) { cz += dt; if (!f && cz > .5) { f = 1; L.przelacz?.(false); graj('dziad-oddech', { poz: V(g().poz.x + Math.sin(g().yaw) * 1.6, 1.5, g().poz.z + Math.cos(g().yaw) * 1.6), glos: .5 }); } if (cz > 2.5) { L.przelacz?.(true); return true; } } }; } },
    wyliczanka: { ile: 1, start() { graj('glos-wyliczanka', { poz: zDaleka(24), glos: .8 }); return czekaj(12); } },
    pozytywka: { ile: 1, start() { const u = graj('pozytywka', { poz: zDaleka(20), glos: .8 }); return { ...czekaj(16), sprzataj() { u?.stop?.(1); } }; } },
    imie: { ile: 1, start() { graj('glos-imie', { poz: zDaleka(9), glos: .7 }); return czekaj(5); } },
    pukanie: { ile: 1, start() { graj('pukanie', { poz: zDaleka(14), glos: .7 }); return czekaj(5); } },
    kartka: { ile: 1, start() { // zapisane na niej jest to, co gracz naprawdę robił
      const G = g(), s = ctx.stan; if ((s.obejrzenia || 0) < 2 && (s.stania || 0) < 60) return null; const p = ctx.swiat?.losowyPunkt?.(G.poz.x, G.poz.z, 7, 14); if (!p || widac(p, .2, 45)) return null;
      const ile = ['', 'Raz', 'Dwa razy', 'Trzy razy', 'Cztery razy', 'Pięć razy', 'Sześć razy', 'Siedem razy', 'Osiem razy', 'Dziewięć razy', 'Dziesięć razy'], o = new THREE.Mesh(new THREE.PlaneGeometry(.3, .4), new THREE.MeshStandardMaterial({ color: 0xe8dfc4, emissive: 0x2c2a22, side: 2, roughness: 1 })); o.rotation.set(-1.45, 0, .4); o.position.set(p.x, .06, p.z); ctx.scena.add(o); let cz = 150, wzieta = false;
      const i = ctx.ui.interakcja({ obj: o, r: 1.9, tekst: 'Podnieś kartkę', akcja() { wzieta = true; const n = s.obejrzenia; ctx.ui.notatka({ styl: 'reka', tresc: (n >= 2 ? `${ile[n] || n + ' razy'} się obejrzałeś.` : `Stałeś w miejscu ${Math.round(s.stania)} sekund.`) + '\n\nNiepotrzebnie. Idę z przodu.' }); } });
      const spr = () => { i.usun(); ctx.scena.remove(o); }; return { krok(dt) { cz -= dt; if (wzieta || (cz < 0 && odl(p) > 12)) { spr(); return true; } }, sprzataj: spr, wTle: true }; } },
    cisza: { ile: 1, start() { ctx.dzwiek?.glosnosc?.(0); let cz = 5; const wroc = () => ctx.dzwiek?.glosnosc?.(ctx.ui?.ust?.glosnosc ?? .8); return { krok(dt) { if ((cz -= dt) < 0) { wroc(); return true; } }, sprzataj: wroc }; } },
  };
  const czekaj = s => ({ krok(dt) { return (s -= dt) < 0; } }), zDaleka = d => { const a = Math.random() * 6.28; return V(g().poz.x + Math.cos(a) * d, 1.3, g().poz.z + Math.sin(a) * d); };
  let ostatni = '', nicPodRzad = 0; const uzyte = {};
  S.SPIS = SPIS; S.zrob = n => { const s = SPIS[n].start(); if (s) { sceny.push(s); uzyte[n] = (uzyte[n] || 0) + 1; ostatni = n; } return s; };
  function uderz() {
    if (nicPodRzad < 1 && Math.random() < .28) { nicPodRzad++; return; } nicPodRzad = 0; // celowe nic
    const pula = Object.keys(SPIS).filter(n => n !== ostatni && (uzyte[n] || 0) < SPIS[n].ile).sort((a, b) => (uzyte[a] || 0) - (uzyte[b] || 0) || Math.random() - .5);
    if (SPIS.naStreamie.ile > (uzyte.naStreamie || 0) && ctx.telefon?.otwarty) pula.unshift('naStreamie'); for (const n of pula) if (S.zrob(n)) return; }

  // ——— stół dożynkowy: głowy ruszają się tylko, gdy nikt nie patrzy
  let stol = null, szosty = null; const cel = V(0, 0, 0);
  function przyStole(dt) {
    const k = ctx.swiat?.krzesla; if (!stol) { if (!k?.length || !ctx.postacie?.strach) return; const m = ctx.swiat.MIEJSCA?.stol || { x: 48, z: 30 }, wolne = S.wolne = k.find(a => a.wolne) || k[k.length - 1]; S.srodekStolu = m; stol = k.filter(a => a !== wolne).slice(0, 5).map(a => ({ ...a, s: strach(a.x, a.z, a.ry, { poza: 'siedzi' }) })); }
    if (odl(S.srodekStolu) > 25) return; if ((prog -= dt) > 0) return; prog = .3; cel.set(g().poz.x, 1.6, g().poz.z); for (const a of szosty ? [...stol, szosty] : stol) if (!widac(a, 1.2, 46)) { a.s?.patrzNa?.(cel); a.obrocony = true; }
  }

  // ——— strachy przy karmnikach (po zdrapce): zawsze najpierw fałszywa ulga
  zd.on('zdrapka', ({ nr }) => {
    const G = g(); S.spokoj(45);
    if (nr === 2 && stol && !szosty) { potem(3, () => graj('sztucce', { poz: V(S.srodekStolu.x, .8, S.srodekStolu.z), glos: .6 })); potem(7, () => ctx.ui?.napis?.('Wiatr. To tylko wiatr.', 3)); // ulga, a krzesło czeka, aż odwrócisz wzrok
      sceny.push({ wTle: true, t: 0, krok(dt) { this.t += dt; const w = S.wolne; if (this.t < 8) return; if (!szosty) { if (widac(w, 1.1, 50)) return; szosty = { ...w, s: strach(w.x, w.z, w.ry, { poza: 'siedzi' }) }; cel.set(G.poz.x, 1.6, G.poz.z); szosty.s?.patrzNa?.(cel); return; } if (odl(w) > 22) return true; if (widac(w, 1.1, 27)) { S.huk(V(w.x, 1.2, w.z)); return true; } } }); }
    if (nr === 1) { const p0 = { x: G.poz.x, z: G.poz.z }; potem(2.5, () => graj('wrony', { poz: zDaleka(7), glos: .9 })); potem(5, () => ctx.ui?.napis?.('Wrony. Tylko wrony.', 3)); // przy wzięciu przedmiotu: ktoś stoi tuż za plecami
      let s = null, p = null; sceny.push({ wTle: true, t: 0, krok(dt) { this.t += dt; if (this.t < 7.5) return; if (odl(p0) > 30) return true; if (!s) { if (G.predkosc > .3 && this.t < 14) return; const a = G.yaw; for (const d of [2.4, 1.9, 1.5]) for (const o of [0, .5, -.5]) { const q = { x: G.poz.x + Math.sin(a + o) * d, z: G.poz.z + Math.cos(a + o) * d }, r = { ...q }; ctx.swiat?.kolizja?.(r, .3); if (!p && Math.hypot(r.x - q.x, r.z - q.z) < .05) p = q; } if (!p) return true; s = strach(p.x, p.z, doGracza(p), { czapka: false }); return; }
        if (this.w) { if (this.t > this.w) { zniknij(s); return true; } return; } if (odl(p) > 9) { s.usun(); return true; } if (widac(p, 1.5, 34)) { cel.set(G.poz.x, 1.6, G.poz.z); s?.patrzNa?.(cel); S.huk(V(p.x, 1.6, p.z)); this.w = this.t + .9; } }, sprzataj() { s?.usun(); } }); }
    if (nr === 3) { const m = ctx.swiat?.MIEJSCA?.studnia || { x: -44, z: -34 }, st = ctx.swiat?.rekwizyty?.studnia, w = st ? { x: st.position.x, z: st.position.z } : m, sw = V(w.x, .4, w.z); potem(3, () => { graj('glos-studnia', { poz: sw }); ctx.ui?.napis?.('Stary… jestem tu na dole. Podaj rękę.', 5, { kto: 'Głos ze studni' }); }); potem(11, () => { graj('glos-studnia2', { poz: sw }); ctx.ui?.napis?.('Żartowałem.', 2.5, { kto: 'Głos ze studni' }); });
      let s = null; sceny.push({ wTle: true, t: 0, krok(dt) { this.t += dt; if (this.t < 14.5) return; const d = odl(w); if (d > 14) return true; if (!s) { if (!(widac(w, 1.2, 30) && d < 6)) return this.t > 60; s = strach(w.x, w.z, doGracza(w)); if (!s) return true; s.obiekt.position.y = -1.7; this.u = 0; S.huk(sw); } this.u += dt; s.obiekt.position.y = Math.min(.35, -1.7 + this.u * 14); if (this.u > 1.1) { zniknij(s); return true; } }, sprzataj() { s?.usun(); } }); }
  });
  zd.on('zlapany', () => { S.huk(null, { zawsze: true }); S.dolicz(); za.length = 0; faza = 'spokoj'; t = 0; doNast = los(60, 100); });

  S.krok = dt => {
    if (!g()?.poz) return; for (let i = 0; i < za.length; i++) if (ctx.czas >= za[i].t) { const [z] = za.splice(i--, 1); z.f(); } licz(dt); przyStole(dt);
    for (const s of [...sceny]) { let k; try { k = s.krok(dt); } catch (e) { console.error('strach', e.stack || e); k = true; } if (k) { const i = sceny.indexOf(s); if (i >= 0) sceny.splice(i, 1); } }
    const ef = ctx.obraz?.efekt; if (blysk > 0) { blysk = Math.max(0, blysk - dt * 1.6); if (ef) { ef.aberracja = Math.max(ef.aberracja, blysk); ef.zaklocenia = Math.max(ef.zaklocenia, blysk * .7); ef.winieta = Math.max(ef.winieta, blysk * .6); } }
    const a = ctx.stan.akt, d = ctx.postacie?.dziad, blisko = d && !['pal', 'ukryty', 'scena'].includes(d.stan) && d.dystans < 22, wolno = ['oboz', 'zdrapki', 'stodola'].includes(a) && !blisko && !ctx.ui?.modal && !ctx.ui?.scenka;
    t += dt; let cel = faza === 'narasta' ? Math.min(1, t / 12) * .7 : 0; if (blisko) cel = Math.max(cel, .85 - d.dystans / 40); if (a === 'ucieczka') cel = 1; if (a === 'krag') cel = Math.max(cel, .5); nap += (cel - nap) * (1 - Math.exp(-dt / 1.5)); ctx.dzwiek?.napiecie?.(nap);
    if (!wolno) return; if (faza === 'spokoj') { if (!sceny.some(s => !s.wTle)) doNast -= dt; if (doNast < 0) { faza = 'narasta'; t = 0; S.dl = los(8, 15); } } else if (t > S.dl) { faza = 'spokoj'; t = 0; doNast = los(60, 120); uderz(); }
  };
  return S;
}
