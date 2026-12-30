// Menu, pauza, napisy, cel, interakcje, notatki, ściemnianie, ekran końcowy. Umowa: ../SPOILERY.md
const CSS = `
#ui{--papier:#d9cba6;--tusz:#2b2117;--slaby:#5d4b33;--rdza:#7d2f1c;--zboze:#c9a24b;font-family:"Palatino Linotype",Palatino,Georgia,serif;font-size:clamp(15px,1.9vh,30px);color:#e9e0c8;user-select:none}
#ui *{box-sizing:border-box}#ui [hidden]{display:none!important}
#ui button,#ui input{font:inherit;color:inherit;pointer-events:auto}
.k-tlo{position:absolute;inset:0;display:grid;pointer-events:auto;z-index:20}
#k-menu{justify-content:start;align-items:center;padding:0 7vw;background:linear-gradient(90deg,#070806e0 0,#07080699 45%,#07080600 80%)}
#k-pauza{place-items:center;background:#050604b8}
.k-karta{width:31em;max-height:96vh;overflow:auto;padding:1.5em 2em;color:var(--tusz);background:radial-gradient(120% 90% at 40% 30%,#0000 55%,#6b4d2459),var(--papier);box-shadow:0 1em 3em #000b;outline:1px solid #2b211788;outline-offset:-.6em}
.k-karta h1{margin:.1em 0 0;font-size:3.1em;line-height:1;letter-spacing:.02em;font-weight:700}
.k-karta h2{margin:0;font-size:2em}
.k-pod{margin:.5em 0 1em;font-style:italic;color:var(--slaby)}
.k-klos{display:block;width:100%;height:1.6em;color:var(--slaby)}
#ui .k-karta button{display:block;width:100%;margin:.5em 0;padding:.5em;border:2px solid var(--tusz);background:none;font-size:1.25em;font-weight:700;cursor:pointer}
#ui .k-karta button.gl{background:var(--tusz);color:var(--papier)}
#ui .k-karta button:hover{background:var(--rdza);border-color:var(--rdza);color:#f2e8cd}
.k-karta :focus-visible{outline:3px solid var(--rdza);outline-offset:2px}
.k-suw{display:grid;grid-template-columns:8.5em 1fr;align-items:center;margin:.35em 0}.k-suw input{accent-color:var(--rdza);width:100%}
.k-pt{display:flex;gap:.6em;align-items:center;margin:.5em 0;cursor:pointer;pointer-events:auto}.k-pt input{width:1.15em;height:1.15em;accent-color:var(--rdza)}
.k-ster{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:.15em .7em;margin:.8em 0;font-size:.88em}.k-ster b{font-weight:700}
.k-uw{margin:.7em 0 0;font-size:.86em;color:var(--slaby);border-top:1px solid #2b211766;padding-top:.6em}
#k-napis{position:absolute;left:50%;bottom:11vh;transform:translateX(-50%);max-width:min(44em,58vw);text-align:center;font-size:1.45em;line-height:1.3;text-shadow:0 0 .4em #000,0 0 .15em #000,0 2px 2px #000;transition:opacity .25s;z-index:14}
#k-napis b{display:block;font-size:.72em;color:var(--zboze);font-weight:700}
#k-cel{position:absolute;left:3vw;top:3.4vh;max-width:25em;font-size:1.12em;text-shadow:0 0 .4em #000,0 1px 2px #000;border-left:3px solid var(--zboze);padding-left:.7em;opacity:.55;transition:opacity 1s}#k-cel.nowy{opacity:1}
#k-kropka{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:#fff8}
#k-podp{position:absolute;left:50%;top:57%;transform:translateX(-50%);display:flex;align-items:center;gap:.6em;font-size:1.2em;text-shadow:0 0 .4em #000,0 1px 2px #000}
#k-podp i{--p:0;display:grid;place-items:center;width:2.1em;height:2.1em;border-radius:50%;font-style:normal;font-weight:700;background:radial-gradient(#14110b 62%,#0000 64%),conic-gradient(var(--zboze) calc(var(--p)*360deg),#fff4 0)}
#k-cisza{position:absolute;left:50%;top:5vh;transform:translateX(-50%);font-style:italic;font-size:1.35em;color:#cfd8dc;text-shadow:0 0 .5em #000,0 0 .2em #000;opacity:0;transition:opacity .7s;z-index:30;text-align:center}#k-cisza.jest{opacity:1}
#k-cisza small{display:block;font-size:.68em;opacity:.8}
#k-ciemno{position:absolute;inset:0;background:#000;opacity:0;z-index:12}
#k-modal{z-index:16;place-items:center;background:#0006}
.k-notka{position:relative;width:min(34em,80vw);max-height:84vh;overflow:auto;padding:2.2em 2.4em 1.6em;color:#241c12;background:repeating-linear-gradient(#0000 0 1.58em,#54627b30 1.58em 1.65em),radial-gradient(130% 100% at 60% 20%,#0000 50%,#5b3f1a66),#dccfab;box-shadow:0 1em 3em #000c;transform:rotate(-.7deg);white-space:pre-line;line-height:1.65}
.k-notka h3{margin:0 0 .6em;font-size:1.25em}
.k-notka.reka{font-family:"Segoe Print","Ink Free","Bradley Hand",cursive;font-size:1.08em;color:#1d2540}
.k-notka.druk{font-family:"Courier New",monospace;background:radial-gradient(130% 100% at 60% 20%,#0000 50%,#5b3f1a66),#d8cba9;font-weight:700}
.k-notka.zdjecie{width:auto;max-width:92vw;background:#e4d9bd;padding:1.2em 1.2em .8em;font-family:"Segoe Print","Ink Free",cursive}.k-notka canvas{display:block;max-width:86vw;max-height:66vh;margin-bottom:.6em}
.k-dalej{margin-top:.8em;font:.85em "Palatino Linotype",Georgia,serif;color:#5d4b33;white-space:normal}
#k-koniec{place-items:center;background:#000;text-align:center;align-content:center;gap:1em}#k-koniec h1{font-size:3.2em;margin:0;color:var(--papier)}#k-koniec p{margin:0;font-size:1.15em}
#k-koniec button{margin-top:1em;padding:.5em 2em;font-size:1.2em;background:none;border:2px solid var(--papier);cursor:pointer}#k-koniec button:hover,#k-koniec button:focus-visible{background:var(--papier);color:#15110a}
`;
const KLOS = `<svg class="k-klos" viewBox="0 0 400 22" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g fill="currentColor"><path d="M0 10.5h150v1H0zM250 10.5h150v1H250z"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<ellipse cx="${166 + i * 11}" cy="7" rx="6.5" ry="2.6" transform="rotate(-24 ${166 + i * 11} 7)"/><ellipse cx="${166 + i * 11}" cy="15" rx="6.5" ry="2.6" transform="rotate(24 ${166 + i * 11} 15)"/>`).join('')}</g></svg>`;
const suwaki = `<label class="k-suw">Głośność<input type="range" name="glosnosc" min="0" max="1" step=".05"></label><label class="k-suw">Czułość myszy<input type="range" name="czulosc" min=".2" max="3" step=".05"></label><label class="k-pt"><input type="checkbox" name="lagodnie">Łagodniejsze strachy (bez huku i błysku)</label>`;

export default async function (ctx) {
  const { THREE, zd, test } = ctx, el = document.querySelector('#ui'), plotno = ctx.renderer.domElement;
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  el.innerHTML = `<div id="k-ciemno"></div><div id="k-kropka"></div><div id="k-cel" hidden></div><div id="k-podp" hidden><i>E</i><span></span></div><div id="k-napis" role="status"></div><div id="k-cisza">świerszcze milkną<small>zgaś światło i stój</small></div>
  <div id="k-modal" class="k-tlo" hidden></div>
  <div id="k-menu" class="k-tlo"><div class="k-karta">${KLOS}<h1>Kukurydziad</h1><p class="k-pod">Noc po dożynkach. Adamcy nie wrócił z pola.</p><button class="gl" id="k-graj">Graj</button>${suwaki}
  <div class="k-ster"><b>WASD</b><span>chodzenie</span><b>F</b><span>latarka</span><b>Shift</b><span>bieg (głośny)</span><b>T</b><span>telefon</span><b>Ctrl / C</b><span>kucanie (ciszej)</span><b>E</b><span>użyj, przytrzymaj</span></div>
  <p class="k-uw">Najlepiej w słuchawkach i po ciemku. W grze są nagłe huki i migotanie obrazu.</p></div></div>
  <div id="k-pauza" class="k-tlo" hidden><div class="k-karta"><h2>Pauza</h2><p class="k-pod">Ono też czeka.</p><button class="gl" id="k-wroc">Wracam do gry</button>${suwaki}</div></div>
  <div id="k-koniec" class="k-tlo" hidden></div>`;
  const $ = s => el.querySelector(s), menu = $('#k-menu'), pauza = $('#k-pauza'), modalEl = $('#k-modal'), napisEl = $('#k-napis'), celEl = $('#k-cel'), podp = $('#k-podp'), ciemno = $('#k-ciemno');

  // ustawienia
  const ust = { glosnosc: .8, czulosc: 1, lagodnie: false }; try { Object.assign(ust, JSON.parse(localStorage.kukurydziad || '{}')); } catch {}
  function ustaw() {
    for (const i of el.querySelectorAll('input[name]')) i.type === 'checkbox' ? i.checked = ust[i.name] : i.value = ust[i.name];
    ctx.dzwiek?.glosnosc?.(ust.glosnosc); if (ctx.gracz) ctx.gracz.czulosc = ust.czulosc; ctx.stan.lagodnie = ust.lagodnie;
    try { localStorage.kukurydziad = JSON.stringify(ust); } catch {}
  }
  el.addEventListener('input', e => { const i = e.target; if (i.name in ust) { ust[i.name] = i.type === 'checkbox' ? i.checked : +i.value; ustaw(); } });

  // pauza i pointer lock: mysz jest wolna tylko w menu, pauzie, minigrze i na końcu
  let wMenu = true, wPauzie = false, modal = null, naKoncu = false;
  const odswiez = () => { ctx.pauza = wMenu || wPauzie || naKoncu || !!modal?.stoi; menu.hidden = !wMenu; pauza.hidden = !wPauzie; };
  function zlap() {
    if (test || document.pointerLockElement) return;
    ctx.gracz?.zajmijMysz?.(); setTimeout(() => { if (!document.pointerLockElement) stop(); }, 700); // przeglądarka odmówiła: pauza z przyciskiem
  }
  function stop() { if (wMenu || wPauzie || naKoncu || modal) return; wPauzie = true; odswiez(); zd.emit('pauza', { jest: true }); $('#k-wroc').focus(); }
  function wroc() { wPauzie = false; odswiez(); zd.emit('pauza', { jest: false }); zlap(); }
  function graj() { if (!wMenu) return; wMenu = false; odswiez(); ctx.dzwiek?.start?.(); ustaw(); zd.emit('graj'); zlap(); }
  $('#k-graj').onclick = graj; $('#k-wroc').onclick = wroc;
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && !test) stop(); });
  addEventListener('blur', () => { if (!test) stop(); });

  const ui = {
    ust, el, get modal() { return modal; }, menu: { pokaz() { wMenu = true; odswiez(); }, graj },
    /** Okno na środku. stoi: świat czeka (notatki). Zwraca funkcję zamykającą z wynikiem. */
    otworz(wezel, { stoi = false, zamknieto, klawisze } = {}) {
      modal?.zamknij(null); const m = modal = { stoi, klawisze, od: performance.now(), zamknij(w) { if (modal !== m) return; modal = null; modalEl.hidden = true; modalEl.replaceChildren(); ctx.gracz?.zablokuj?.(!!ui.scenka); odswiez(); zlap(); zamknieto?.(w); } };
      modalEl.replaceChildren(wezel); modalEl.hidden = false; ctx.gracz?.zablokuj?.(true); ui.podpowiedz(null); odswiez(); if (document.pointerLockElement) document.exitPointerLock(); return m;
    },
    scenka: false, // fabuła: gracz zablokowany, bez interakcji
    napis(tekst, s = 4, { kto } = {}) { napisEl.textContent = ''; if (kto) { const b = document.createElement('b'); b.textContent = kto; napisEl.append(b); } napisEl.append(tekst); napisEl.style.opacity = 1; napisDo = ctx.czas + s; zd.emit('napis', { tekst, kto }); },
    cel(t) { if (!t) { celEl.hidden = true; return; } celEl.hidden = false; celEl.textContent = t; celEl.classList.add('nowy'); celDo = ctx.czas + 9; },
    podpowiedz(t, p = 0, klawisz = 'E') { podp.hidden = !t; if (t) { podp.lastChild.textContent = t; podp.firstChild.textContent = klawisz; podp.firstChild.style.setProperty('--p', p); } },
    notatka({ tytul, tresc = '', styl = 'reka', obraz }) {
      return new Promise(f => {
        const d = document.createElement('div'); d.className = 'k-notka ' + styl;
        if (obraz) d.append(obraz); if (tytul) { const h = document.createElement('h3'); h.textContent = tytul; d.append(h); }
        d.append(tresc); const s = document.createElement('div'); s.className = 'k-dalej'; s.textContent = 'E albo kliknięcie: odłóż'; d.append(s);
        const m = ui.otworz(d, { stoi: true, zamknieto: f, klawisze: e => (e.code === 'KeyE' || e.code === 'Space') && m.zamknij() }); modalEl.onclick = () => { if (modal === m && performance.now() - m.od > 300) m.zamknij(); };
        ctx.dzwiek?.graj?.('papier');
      });
    },
    ciemnosc(v, s = 1) { sciemn = { od: +ciemno.style.opacity || 0, do: v, t: 0, s: Math.max(s, .001) }; return new Promise(f => sciemn.f = f); },
    cisza(b) { $('#k-cisza').classList.toggle('jest', !!b); },
    /** {obj|poz (mogą być funkcją), r, tekst, trzymaj, warunek, akcja, postep(p, dt), pamietaj} */
    interakcja(o) { o = { r: 2, trzymaj: 0, p: 0, ...o }; lista.push(o); o.usun = () => { const i = lista.indexOf(o); if (i >= 0) lista.splice(i, 1); }; return o; },
    lista: [],
    koniec({ czas = 0, smaczki = 0, zlapania = 0, tekst = '' } = {}) {
      naKoncu = true; addEventListener('beforeunload', e => e.stopImmediatePropagation(), true); modal?.zamknij(); odswiez(); document.exitPointerLock?.(); const k = $('#k-koniec'), m = Math.floor(czas / 60), s = String(Math.floor(czas % 60)).padStart(2, '0');
      k.innerHTML = `<h1>Kukurydziad</h1><p>${tekst}</p><p>Czas w polu: ${m}:${s}</p><p>Dziad złapał Cię: ${zlapania} ${zlapania === 1 ? 'raz' : 'razy'}</p><p>Ślady po Adamcym: ${smaczki} / 7</p><button>Jeszcze raz</button>`; k.querySelector('button').onclick = () => location.assign(location.pathname); k.hidden = false; napisEl.style.opacity = 0;
    },
    krok(dt) {
      if (napisDo && ctx.czas > napisDo) { napisEl.style.opacity = 0; napisDo = 0; } if (celDo && ctx.czas > celDo) { celEl.classList.remove('nowy'); celDo = 0; }
      if (sciemn) { const c = sciemn; c.t = Math.min(1, c.t + dt / c.s); ciemno.style.opacity = c.od + (c.do - c.od) * c.t; if (c.t === 1) { sciemn = null; c.f?.(); } }
      $('#k-kropka').hidden = !!(modal || ui.scenka); const nacisk = swiezeE; swiezeE = false; const gp = ctx.gracz?.poz; if (!gp || modal || ui.scenka) { if (!modal) ui.podpowiedz(null); return; }
      // najbliższa rzecz, na którą gracz mniej więcej patrzy (tylko w poziomie, żeby nie szukać małych rzeczy przy ziemi)
      ctx.kamera.getWorldDirection(kier); const kd = Math.hypot(kier.x, kier.z) || 1; let naj = null, ocena = 9e9;
      for (const o of lista) {
        if (o.warunek && !o.warunek()) continue; const ob = typeof o.obj === 'function' ? o.obj() : o.obj, p = ob ? ob.getWorldPosition(v) : typeof o.poz === 'function' ? o.poz() : o.poz; if (!p) continue;
        const dx = p.x - gp.x, dz = p.z - gp.z, d = Math.hypot(dx, dz); if (d > o.r) continue; const c = d < .4 ? 1 : (dx * kier.x + dz * kier.z) / d / kd; if (c < .55) continue; const w = d + (1 - c) * 4; if (w < ocena) { ocena = w; naj = o; }
      }
      for (const o of lista) if (o !== naj && !o.pamietaj) o.p = 0;
      if (trzymane && trzymane !== naj) { trzymane.puszczono?.(); trzymane = null; }
      if (!naj) return ui.podpowiedz(null);
      const tekst = typeof naj.tekst === 'function' ? naj.tekst() : naj.tekst;
      if (naj.trzymaj) {
        if (eWcisniete) { trzymane = naj; naj.p = Math.min(1, naj.p + dt / naj.trzymaj); naj.postep?.(naj.p, dt); if (naj.p >= 1) { naj.p = 0; trzymane = null; eWcisniete = false; naj.puszczono?.(); naj.akcja?.(); } }
        else { if (trzymane) { naj.puszczono?.(); trzymane = null; } if (!naj.pamietaj) naj.p = Math.max(0, naj.p - dt * 2); }
      } else if (nacisk) { ctx.dzwiek?.graj?.('klik', { glos: .4 }); naj.akcja?.(); if (modal) return; }
      ui.podpowiedz(tekst, naj.trzymaj ? naj.p : 0);
    },
  };
  const lista = ui.lista, v = new THREE.Vector3(), kier = new THREE.Vector3(); let napisDo = 0, celDo = 0, sciemn = null, eWcisniete = false, swiezeE = false, trzymane = null;
  addEventListener('keydown', e => {
    if (e.repeat) return;
    if (modal) { if (e.code === 'Escape') modal.zamknij(null); else if (e.code === 'KeyF' && !modal.stoi) ctx.gracz?.latarka?.przelacz?.(); else modal.klawisze?.(e); return; }
    if (e.code === 'KeyE') eWcisniete = swiezeE = true;
    if (e.code === 'Escape' && !test) wPauzie ? wroc() : stop();
  });
  addEventListener('keyup', e => { if (e.code === 'KeyE') eWcisniete = false; }); addEventListener('blur', () => { eWcisniete = false; });
  // ściemnianie w pauzie nie rusza, ale ekran startowy ma być od razu
  zd.on('swierszcze', ({ milkna }) => ui.cisza(milkna)); zd.on('zlapany', () => { ui.cisza(false); modal?.zamknij(null); });
  zd.on('gotowe', () => { ustaw(); if (test && !ctx.q.has('menu')) graj(); });
  odswiez(); return ui;
}
