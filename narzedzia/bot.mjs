// Gracz-bot: przechodzi grę na własnych nogach (bez teleportów), stosując zasady gry; podaje czas, złapania i strachy.
//   node narzedzia/bot.mjs [port] [reakcja w s]
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const port = process.argv[2] || 8075, reakcja = +process.argv[3] || 1;
async function scenariusz(reakcja) {
  const G = GRA, S = G.stan, F = G.fabula, U = G.ui, g = G.gracz, M = G.swiat.MIEJSCA, log = [], pisz = t => log.push(`${Math.floor(G.czas / 60)}:${String(Math.floor(G.czas % 60)).padStart(2, '0')} ${t}`);
  const rys = G.obraz.rysuj; G.obraz.rysuj = () => {}; G.recznie = true; G.pauza = false; let cicho = 0, od = 0, wizyty = 0, krokow = 0;
  const kl = (c, t = 'keydown') => dispatchEvent(new KeyboardEvent(t, { code: c })), klik = c => { kl(c); kl(c, 'keyup'); }, podp = () => document.querySelector('#k-podp').hidden ? '' : document.querySelector('#k-podp span').textContent;
  G.zd.on('swierszcze', e => { cicho = e.milkna; od = G.czas; if (e.milkna) wizyty++; }); G.zd.on('zlapany', () => pisz(`ZŁAPANY (${S.akt}, ${g.poz.x | 0}, ${g.poz.z | 0}), ${(G.czas - od).toFixed(1)} s po ciszy`)); G.zd.on('akt', e => pisz('akt ' + e.akt));
  const huk = G.strachy.huk; G.strachy.huk = (...a) => { pisz('huk'); return huk?.(...a); };
  const tik = async s => { G.przewin(s); if (++krokow % 40 === 0) await new Promise(f => setTimeout(f)); };
  /** Cisza świerszczy: po czasie reakcji gasi i stoi, aż wrócą. */
  const uwaga = async () => { if (!cicho || G.czas - od < reakcja || ['ucieczka', 'koniec'].includes(S.akt)) return false; kl('KeyW', 'keyup'); g.latarka.przelacz(false); for (let i = 0; i < 900 && cicho; i++) await tik(.1); await tik(1.5); g.latarka.przelacz(true); return true; };
  const zmodala = async () => { for (let i = 0; i < 20 && U.modal && !F.mini.aktywna; i++) { await new Promise(f => setTimeout(f, 5)); klik('KeyE'); await tik(.2); } };
  async function idz(x, z, r = 1, bieg) { let t = G.swiat.trasa(g.poz.x, g.poz.z, x, z) || [], i = 0, stoi = 0, px = 0, pz = 0;
    for (let n = 0; n < 6000; n++) { if (Math.hypot(x - g.poz.x, z - g.poz.z) < r) { kl('KeyW', 'keyup'); kl('ShiftLeft', 'keyup'); return true; }
      if (await uwaga() || U.scenka || stoi > 30) { if (U.scenka) await tik(4); if (stoi > 30) { g.yaw += 1.5; kl('KeyW'); await tik(.7); } t = G.swiat.trasa(g.poz.x, g.poz.z, x, z) || []; i = 0; stoi = 0; }
      while (i < t.length && Math.hypot(t[i].x - g.poz.x, t[i].z - g.poz.z) < 1) i++; const c = t[i] || { x, z }; g.yaw = Math.atan2(g.poz.x - c.x, g.poz.z - c.z); kl('KeyW'); if (bieg) kl('ShiftLeft');
      await tik(.1); stoi = Math.hypot(g.poz.x - px, g.poz.z - pz) < .02 ? stoi + 1 : 0; px = g.poz.x; pz = g.poz.z; if (S.akt === 'koniec') return true; }
    throw Error(`nie doszedł do ${x | 0}, ${z | 0}; stoi ${g.poz.x.toFixed(1)}, ${g.poz.z.toFixed(1)}; akt ${S.akt}`); }
  async function uzyj(wzor, przytrzymaj) { for (let proba = 0; proba < 8; proba++) { const o = U.lista.find(o => wzor.test(typeof o.tekst === 'function' ? o.tekst() : o.tekst) && (!o.warunek || o.warunek())); if (!o) { await tik(1); continue; }
      const ob = typeof o.obj === 'function' ? o.obj() : o.obj, p = ob ? ob.getWorldPosition(new THREE.Vector3()) : { y: 1, ...(typeof o.poz === 'function' ? o.poz() : o.poz) };
      for (let k = 0; k < 12; k++) { const a = Math.atan2(g.poz.x - p.x, g.poz.z - p.z) + k * .52, q = { x: p.x + Math.sin(a) * 1.6, z: p.z + Math.cos(a) * 1.6 }, w = { ...q }; G.swiat.kolizja(w, .3); if (Math.hypot(w.x - q.x, w.z - q.z) > .05) continue; await idz(q.x, q.z, .45);
        g.yaw = Math.atan2(g.poz.x - p.x, g.poz.z - p.z); g.pitch = Math.atan2(p.y - 1.65, Math.hypot(p.x - g.poz.x, p.z - g.poz.z)); await tik(.2); if (await uwaga()) await tik(.2); if (wzor.test(podp())) { if (przytrzymaj) return true; klik('KeyE'); await tik(.1); g.pitch = 0; return true; } } }
    throw Error(`nie udało się użyć ${wzor}; akt ${S.akt}, podpowiedź „${podp()}”`); }
  let wynik; try {
    G.zd.emit('graj'); await tik(8); await idz(M.oboz.x, M.oboz.z + 3, 1.5); pisz('w obozie'); await uzyj(/kartkę Adam/); await zmodala(); await uzyj(/nagranie/);
    for (let i = 0; i < 900 && S.akt !== 'zdrapki'; i++) { await uwaga(); await tik(.1); } if (S.akt !== 'zdrapki') throw Error('lekcja się nie kończy');
    for (const n of [2, 1, 3]) { const m = M[{ 1: 'przyczepa', 2: 'stol', 3: 'studnia' }[n]]; for (let pr = 0; pr < 6 && !S.zdrapki.includes(n); pr++) { await idz(m.x, m.z, m.r - 1); await uzyj(/^Weź zdrapkę/); if (F.mini.aktywna) { F.mini.aktywna.zdrap(); await tik(4); F.mini.aktywna?.zamknij(); await tik(.3); } } pisz(`zdrapka ${n}: ${S.zdrapki.includes(n)}`); }
    await idz(M.stodola.x, M.stodola.z + 8, 1.5); for (let pr = 0; pr < 6 && !F.w.otwarta; pr++) { await uzyj(/kłódkę/); if (F.mini.aktywna) { F.mini.aktywna.ustaw(S.kod); F.mini.aktywna.sprawdz(); } await tik(2); } pisz('kłódka: ' + F.w.otwarta); await uzyj(/piłę/); pisz('piła: ' + S.pila);
    for (let i = 0; i < 80 && S.akt !== 'krag'; i++) await tik(1); await tik(6); await idz(M.krag.x, M.krag.z + 5, 1.5); pisz('w kręgu');
    for (let pr = 0; pr < 60 && S.akt === 'krag'; pr++) { await uzyj(/Piłuj/, true); kl('KeyE'); for (let i = 0; i < 80 && S.akt === 'krag'; i++) { await tik(.1); if (cicho && G.czas - od > reakcja) { kl('KeyE', 'keyup'); await uwaga(); break; } } kl('KeyE', 'keyup'); await tik(.2); }
    pisz('piłowanie skończone: ' + S.lodygi); await tik(7); for (let pr = 0; pr < 8 && S.akt === 'ucieczka'; pr++) await idz(M.auto.x + .5, M.auto.z - 3, 1, true); await tik(1); wynik = S.akt === 'koniec' ? 'DOSZEDŁ DO KOŃCA' : 'NIE DOSZEDŁ: ' + S.akt;
  } catch (e) { wynik = 'UTKNĄŁ: ' + e.message; }
  G.obraz.rysuj = rys; return `${wynik}; czas gry ${(G.czas / 60).toFixed(1)} min, wizyty ${wizyty}, złapania ${S.zlapania}\n` + log.join('\n');
}
const w = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'foto.mjs'), path.join(os.tmpdir(), 'kukurydziad-bot.png'), '--port', port, '--w', '640', '--h', '360', '--js', `return await (${scenariusz})(${reakcja})`], { encoding: 'utf8' });
console.log((w.stdout + w.stderr).trim()); process.exit(/DOSZEDŁ DO KOŃCA/.test(w.stdout) && !/NIE DOSZEDŁ/.test(w.stdout) ? 0 : 1);
