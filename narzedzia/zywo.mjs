// Próba na żywo: bez trybu testów, prawdziwy klik „Graj”, mysz i klawiatura przez przeglądarkę. Reszta jak foto.mjs
//   (najwyżej 3 naraz, reszta czeka)
//   node narzedzia/foto.mjs wynik.png [--url "miejsce=polana"] [--js "GRA.gra.strzel()"] [--po 300] [--w 1600] [--h 900] [--port 8041]
//        [--klatki 8 --co 40]   seria wynik_00.png… co 40 ms (zrzut sam trwa ok. 0,2 s)
//        [--klatki 8 --dt 4]    seria dokładnie co 4 ms czasu GRY (gra stoi między zdjęciami): do błysku, łuski, zamka, tkaniny. W --js zacznij od: await GRA.przesun(1); GRA.gra.strzel()
//          [--czas]  średni czas klatki bez limitu odświeżania, trójkąty, wywołania
//          [--profil plik.cpuprofile]  profil procesora z czasu --js; [--bezlimitu 1]  bez limitu odświeżania, ale bez pomiaru --czas
// --przed: kod wykonany w stronie przed grą (np. podmiana fetch)
// --js: dowolny kod (może używać await), w stronie jest globalne GRA (czyli ctx z umowy) i THREE; patrzenie: GRA.gracz.yaw / GRA.gracz.pitch (radiany).
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [wy, ...r] = process.argv.slice(2), o = { url: '', js: '', po: 300, w: 1600, h: 900, port: process.env.PORT || 8075, klatki: 1, co: 40, dt: 0 };
for (let i = 0; i < r.length; i++) { const k = r[i].replace(/^--/, ''); o[k] = k === 'czas' ? true : r[++i]; }
const spij = ms => new Promise(f => setTimeout(f, ms)), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'foto-'));
// Własna blokada tej gry (jedna przeglądarka naraz), niezależna od kolejki strzelnicy; rusza dopiero przy 5 GB wolnego RAM
let miejsce; for (;;) { const k = path.join(os.tmpdir(), 'kukurydziad-foto-0'); if (os.freemem() > 5e9) try { fs.mkdirSync(k); miejsce = k; break; } catch { try { if (Date.now() - fs.statSync(k).mtimeMs > 15e4) fs.rmdirSync(k); } catch {} } await spij(500); }
const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--mute-audio', '--no-first-run', '--no-default-browser-check', '--disable-component-update', '--use-angle=d3d11', '--ignore-gpu-blocklist',
  '--autoplay-policy=no-user-gesture-required', `--window-size=${o.w},${o.h}`, ...(o.czas || o.bezlimitu ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []), 'about:blank'], { stdio: 'ignore', windowsHide: true, env: { ...process.env, TEMP: prof, TMP: prof } }); // własny Temp: niedokończone pobrania Chrome znikają razem z profilem
let kod = 0; const straznik = setTimeout(() => { console.log('PRZEKROCZONY CZAS 120 s'); koniec(2); }, 12e4);
// rmSync w Node 24 nie ponawia przy zajętym pliku (EPERM po 1 ms mimo maxRetries), promises.rm czeka, aż Chrome puści pliki. Przy okazji znikają profile sprzed ponad 2 h, po przebiegach zabitych z zewnątrz.
async function koniec(k) { clearTimeout(straznik); ch.kill(); await spij(400); try { fs.rmdirSync(miejsce); } catch {} const tmp = os.tmpdir(), stare = fs.readdirSync(tmp).filter(n => /^foto-\w{6}$/.test(n)).map(n => path.join(tmp, n)).filter(n => { try { return Date.now() - fs.statSync(n).mtimeMs > 72e5; } catch {} });
  for (const n of [prof, ...stare]) try { await fs.promises.rm(n, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch (e) { console.log('UWAGA: profil nie skasowany', n, e.code); } process.exit(k); }
try {
  let pp; for (let i = 0; i < 100 && !pp; i++) { await spij(100); try { pp = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
  const cel = (await (await fetch(`http://127.0.0.1:${pp}/json`)).json()).find(t => t.type === 'page'), ws = new WebSocket(cel.webSocketDebuggerUrl); await new Promise(f => ws.onopen = f);
  let nr = 0; const czeka = {}, wyslij = (method, params = {}) => new Promise(f => { czeka[++nr] = f; ws.send(JSON.stringify({ id: nr, method, params })); });
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) return czeka[d.id]?.(d.result || d);
    if (d.method === 'Runtime.exceptionThrown') { kod = 1; console.log('WYJĄTEK', d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); }
    if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'log'].includes(d.params.type)) console.log(d.params.type.toUpperCase(), d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 700));
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') console.log('BŁĄD', d.params.entry.text, d.params.entry.url || ''); };
  const js = async (expression) => { const w = await wyslij('Runtime.evaluate', { expression: `(async()=>{${expression}})()`, awaitPromise: true, returnByValue: true }); if (w.exceptionDetails) { kod = 1; console.log('WYJĄTEK W --js', w.exceptionDetails.exception?.description); } return w.result?.value; };
  await wyslij('Runtime.enable'); await wyslij('Log.enable'); await wyslij('Page.enable'); await wyslij('Emulation.setDeviceMetricsOverride', { width: +o.w, height: +o.h, deviceScaleFactor: 1, mobile: false });
  if (o.przed) await wyslij('Page.addScriptToEvaluateOnNewDocument', { source: o.przed });
  await wyslij('Page.navigate', { url: `http://localhost:${o.port}/?${o.url}` });
  for (let i = 0; ; i++) { await spij(200); if (await js('return !!window.GRA?.gotowe')) break; if (i > 300) throw Error('gra się nie wczytała w 60 s'); }
  if (o.profil) { await wyslij('Profiler.enable'); await wyslij('Profiler.setSamplingInterval', { interval: 500 }); await wyslij('Profiler.start'); }
  await wyslij('Page.bringToFront'); await wyslij('Emulation.setFocusEmulationEnabled', { enabled: true }); await js("document.addEventListener('pointerlockerror',()=>console.log('pointerlockerror'));const r=Element.prototype.requestPointerLock;Element.prototype.requestPointerLock=async function(o){try{const w=await r.call(this,o);console.log('lock ok',JSON.stringify(o));return w}catch(e){console.log('lock',e.name,e.message);throw e}}");
  { const klaw = (t, code, key, k) => wyslij('Input.dispatchKeyEvent', { type: t, code, key, windowsVirtualKeyCode: k }), stan = () => js('const g=GRA.gracz;return JSON.stringify({pauza:GRA.pauza,lock:!!document.pointerLockElement,z:+g.poz.z.toFixed(2),x:+g.poz.x.toFixed(2),yaw:+g.yaw.toFixed(3),pr:+g.predkosc.toFixed(2),akt:GRA.stan.akt,czas:+GRA.czas.toFixed(1)})');
    const b = JSON.parse(await js("const b=[...document.querySelectorAll('button')].find(b=>/Graj/.test(b.textContent)).getBoundingClientRect();return JSON.stringify([b.x+b.width/2,b.y+b.height/2])"));
    for (const type of ['mousePressed', 'mouseReleased']) await wyslij('Input.dispatchMouseEvent', { type, x: b[0], y: b[1], button: 'left', clickCount: 1 }); await spij(1500); console.log('po kliknięciu', await stan());
    await klaw('keyDown', 'KeyW', 'w', 87); await spij(2000); console.log('W 2 s', await stan()); await klaw('keyDown', 'ShiftLeft', 'Shift', 16); await spij(1500); console.log('bieg', await stan()); await klaw('keyUp', 'ShiftLeft', 'Shift', 16); await klaw('keyUp', 'KeyW', 'w', 87);
    for (let i = 1; i < 11; i++) await wyslij('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 640 + i * 20, y: 360 }); await spij(300); console.log('mysz w prawo', await stan());
    await klaw('keyDown', 'KeyT', 't', 84); await klaw('keyUp', 'KeyT', 't', 84); await spij(1500); console.log('dźwięk', await js("const c=GRA.dzwiek.kontekst||GRA.dzwiek.ctx;return c?c.state:'brak uchwytu'"), await js('const n=GRA.klatka,t=performance.now();await new Promise(f=>setTimeout(f,2000));return "klatek/s "+((GRA.klatka-n)/(performance.now()-t)*1000).toFixed(0)')); 
    await js('document.exitPointerLock()'); await spij(400); console.log('po Esc', await stan()); }
  if (o.js) { const w = await js(o.js); if (o.profil) fs.writeFileSync(o.profil, JSON.stringify((await wyslij('Profiler.stop')).profile)); if (w !== undefined) console.log('WYNIK', typeof w === 'string' ? w : JSON.stringify(w)); }
  await spij(+o.po);
  for (let i = 0; i < o.klatki; i++) { const s = await wyslij('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(o.klatki > 1 ? wy.replace(/\.png$/, `_${String(i).padStart(2, '0')}.png`) : wy, Buffer.from(s.data, 'base64')); await (+o.dt ? js(`await GRA.przesun(${+o.dt})`) : spij(+o.co)); }
  if (o.czas) console.log('CZAS', await js('const n0=GRA.klatka,t0=performance.now(); await new Promise(f=>setTimeout(f,3000)); const i=GRA.info; return `klatka ${((performance.now()-t0)/(GRA.klatka-n0)).toFixed(2)} ms, trójkąty ${i.trojkaty}, wywołania ${i.wywolania}, tekstury ${GRA.renderer.info.memory.textures}`'));
} catch (e) { kod = 1; console.log('BŁĄD NARZĘDZIA', e.message); }
await koniec(kod);
