// Przechodzi całą fabułę przez prawdziwe interakcje (teleport + E + minigry), ze złapaniem w każdym akcie.
//   node narzedzia/przejscie.mjs [port] [zdjecie.png]
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const port = process.argv[2] || 8080, png = process.argv[3] || path.join(os.tmpdir(), 'kukurydziad-przejscie.png');
async function scenariusz() {
  const G = GRA, S = G.stan, F = G.fabula, U = G.ui, log = [], blad = t => { throw Error(`[${S.akt}] ${t}; na ekranie: „${document.querySelector('#k-podp').innerText}”, cel: „${document.querySelector('#k-cel').textContent}”`); };
  const tik = () => new Promise(f => setTimeout(f)), min = async s => { G.przewin(s); await tik(); }, kl = c => { dispatchEvent(new KeyboardEvent('keydown', { code: c })); dispatchEvent(new KeyboardEvent('keyup', { code: c })); }, oczekuj = (w, t) => { if (!w) blad(t); };
  const podp = () => document.querySelector('#k-podp').hidden ? '' : document.querySelector('#k-podp span').textContent;
  G.recznie = true; const zegar = performance.now(), D = () => G.postacie?.dziad;
  /** Staje w wolnym miejscu przy rzeczy i patrzy na nią, aż gra sama pokaże tę podpowiedź. */
  async function podejdz(wzor) {
    for (const o of U.lista) { const t = typeof o.tekst === 'function' ? o.tekst() : o.tekst; if (!wzor.test(t) || (o.warunek && !o.warunek())) continue; const ob = typeof o.obj === 'function' ? o.obj() : o.obj, p = ob ? ob.getWorldPosition(new THREE.Vector3()) : typeof o.poz === 'function' ? o.poz() : o.poz; if (!p) continue;
      for (const r of [1.2, 1.6, 1.95]) for (let i = 0; i < 12; i++) { if (r > o.r) continue; const a = i / 12 * 6.283, q = new THREE.Vector3(p.x + Math.sin(a) * r, 0, p.z + Math.cos(a) * r), k = q.clone(); G.swiat.kolizja?.(k, .3); if (k.distanceTo(q) > .05) continue; G.gracz.teleport(q.x, q.z, a); G.przewin(.04); if (wzor.test(podp())) return o; } }
    blad(`nie da się podejść do ${wzor}`); }
  const uzyj = async wzor => { await podejdz(wzor); kl('KeyE'); await min(.05); };
  const czytaj = async wzor => { await uzyj(wzor); oczekuj(U.modal, `notatka ${wzor} się nie otworzyła`); await new Promise(f => setTimeout(f, 20)); kl('KeyE'); await min(.1); oczekuj(!U.modal, 'notatka się nie zamknęła'); };
  const zlap = async () => { const z = S.zlapania, a = S.akt; D()?.atakPrzedKamera?.(1.4); G.zd.emit('zlapany', {}); await min(3.6); const b = S.bezpieczne; oczekuj(S.zlapania === z + 1, 'złapanie nie policzone'); oczekuj(!U.scenka && !U.modal, 'po odrodzeniu gracz zablokowany'); oczekuj(Math.hypot(b.x - G.gracz.poz.x, b.z - G.gracz.poz.z) < 1.5, 'odrodzenie nie w bezpiecznym miejscu'); oczekuj(S.akt === a, 'złapanie zmieniło akt'); D()?.znik?.(); log.push(`złapanie w „${a}” ok`); };
  const czekaj = async (f, s, t) => { for (let i = 0; i < s; i++) { if (f()) return; await min(1); } if (!f()) blad(t); };

  await min(1); oczekuj(S.akt === 'start', 'nie zaczyna od startu'); await min(12); await uzyj(/drogowskaz/); await zlap();
  const m = k => G.swiat.MIEJSCA?.[k] || { oboz: { x: -4, z: 42 }, krag: { x: 0, z: -6, r: 8 }, auto: { x: 0, z: 76, r: 6 } }[k];
  G.gracz.teleport(m('oboz').x, m('oboz').z + 4, 0); await min(1); oczekuj(S.akt === 'oboz', 'wejście się nie zamknęło'); await zlap();
  await czytaj(/kartkę Adam/); await uzyj(/nagranie/); await min(29); await czekaj(() => S.akt === 'zdrapki', 60, 'lekcja z Dziadem się nie kończy'); await zlap(); log.push('obóz i lekcja ok');
  for (const n of [2, 3, 1]) { if (S.zdrapki.includes(n)) continue; const o = U.lista.filter(o => o.tekst === 'Weź zdrapkę z karmnika')[n - 1], war = o.warunek; // tylko ten karmnik
    await podejdz(/^Weź zdrapkę/); const ob = o.obj() || {}; const p = ob.isObject3D ? ob.getWorldPosition(new THREE.Vector3()) : o.poz(); let jest = false; for (const r of [1.2, 1.7, 2.1]) for (let i = 0; i < 12 && !jest; i++) { const a = i / 12 * 6.283, q = new THREE.Vector3(p.x + Math.sin(a) * r, 0, p.z + Math.cos(a) * r), k = q.clone(); G.swiat.kolizja?.(k, .3); if (k.distanceTo(q) > .05) continue; G.gracz.teleport(q.x, q.z, a); G.przewin(.04); jest = /^Weź/.test(podp()); } oczekuj(jest, `karmnik ${n} niedostępny`);
    if (n === 2) { kl('KeyE'); await min(.1); oczekuj(U.modal, 'zdrapka się nie otworzyła'); F.mini.aktywna.zdrap(.3); await zlap(); oczekuj(!S.zdrapki.length, 'złapany w minigrze dostał cyfrę'); G.gracz.teleport(G.gracz.poz.x, G.gracz.poz.z, G.gracz.yaw); await podejdz(/^Weź/); const d = p; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; G.gracz.teleport(d.x + Math.sin(a) * 1.6, d.z + Math.cos(a) * 1.6, a); G.przewin(.04); if (/^Weź/.test(podp())) break; } }
    kl('KeyE'); await min(.1); oczekuj(F.mini.aktywna, 'zdrapka się nie otworzyła'); F.mini.aktywna.zdrap(); oczekuj(F.mini.aktywna.gotowe, 'zdrapanie nie zaliczone'); F.mini.aktywna.zamknij(); await min(.2); oczekuj(S.zdrapki.includes(n), `cyfra ${n} nie zapisana`); await min(10); D()?.znik?.(); if (war !== o.warunek) blad('?'); }
  log.push('trzy zdrapki ok'); await min(1); oczekuj(S.akt === 'stodola', 'po trzech zdrapkach nie ma aktu szopy'); await zlap();
  await uzyj(/zdrapka/); F.mini.aktywna.zdrap(); F.mini.aktywna.zamknij(); await min(.2); oczekuj(S.smaczki.includes('zdrapka'), 'wygrana zdrapka');
  await uzyj(/kłódkę/); oczekuj(F.mini.aktywna, 'kłódka się nie otworzyła'); F.mini.aktywna.ustaw([(S.kod[0] + 1) % 10, S.kod[1], S.kod[2]]); F.mini.aktywna.sprawdz(); oczekuj(F.mini.aktywna, 'zły kod otworzył kłódkę'); F.mini.aktywna.ustaw(S.kod); F.mini.aktywna.sprawdz(); await min(1); oczekuj(F.w.otwarta, 'dobry kod nie otworzył'); await min(1);
  const brak = []; for (const w of [/strug/, /torby/, /hokejowy/, /czapkę/]) try { await uzyj(w); } catch (e) { brak.push(w.source); } try { await czytaj(/Obejrzyj zdjęcie/); } catch { brak.push('zdjęcie'); if (U.modal) U.modal.zamknij(); }
  await uzyj(/piłę/); oczekuj(S.pila, 'piła niewzięta'); await czekaj(() => S.akt === 'krag', 50, 'scena w szopie się nie kończy'); log.push('szopa ok'); await zlap();
  for (let i = 0; i < 3; i++) { D()?.znik?.(); await podejdz(/Piłuj/); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })); await min(3); if (!i) { dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' })); await min(3); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })); } await min(3.2); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' })); await min(.2); oczekuj(S.lodygi === i + 1, `łodyga ${i + 1} nieprzepiłowana`); }
  await min(1); oczekuj(S.akt === 'ucieczka', 'brak ucieczki'); await min(8); await zlap(); G.gracz.teleport(m('auto').x + 1, m('auto').z - m('auto').r + 2, 3.14); await min(.5); oczekuj(S.akt === 'koniec', 'auto nie kończy ucieczki'); G.zd.emit('zlapany', {}); log.push('ucieczka ok');
  await min(34); await tik(); oczekuj(U.modal, 'brak ostatniego zdjęcia'); await new Promise(f => setTimeout(f, 20)); kl('KeyE'); await min(.1); oczekuj(!document.querySelector('#k-koniec').hidden, 'brak ekranu końcowego');
  return `PRZESZŁO w ${((performance.now() - zegar) / 1000).toFixed(1)} s, czas gry ${Math.round(S.czas)} s, smaczki ${S.smaczki.length}/7 (${S.smaczki}), złapania ${S.zlapania}${brak.length ? ', BRAKUJE W ŚWIECIE: ' + brak : ''}\n` + log.join('\n');
}
const w = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'foto.mjs'), png, '--port', port, '--w', '1280', '--h', '720', '--js', `return await (${scenariusz})()`], { encoding: 'utf8' }), t = w.stdout + w.stderr;
console.log(t.trim()); const zle = !/PRZESZŁO/.test(t) || /^(WYJĄTEK|ERROR|BŁĄD(?!.*favicon)|PRZEKROCZONY)/m.test(t); console.log(zle ? 'NIE PRZESZŁO' : 'OK'); process.exit(zle ? 1 : 0);
