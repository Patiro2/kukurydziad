// Telefon: stream Adamcego. Obraz z tyłu gracza, ślad kompresji, widzowie i czat. Umowa: ../SPOILERY.md
const CSS = `#t-tel{position:absolute;right:2.4vw;bottom:-80vh;width:31vh;padding:1.1vh;background:#0b0c0d;border:.2vh solid #34373a;border-radius:3vh;box-shadow:0 2vh 6vh #000c;transition:bottom .35s cubic-bezier(.2,.8,.3,1);z-index:13;font-family:"Segoe UI",system-ui,sans-serif}
#t-tel.jest{bottom:3vh}#t-ekran{position:relative;height:55vh;overflow:hidden;border-radius:2vh;background:#000}#t-ekran canvas{width:100%;height:100%;display:block;object-fit:cover}
#t-gora{position:absolute;left:1vh;right:1vh;top:1.1vh;display:flex;gap:.7vh;align-items:center;font-size:1.55vh;color:#fff;text-shadow:0 1px 3px #000}#t-gora b{background:#c4161c;padding:.15vh .8vh;border-radius:.5vh;letter-spacing:.05em}#t-widz{background:#000a;padding:.15vh .8vh;border-radius:.5vh}#t-gora i{margin-left:auto;font-style:normal}
#t-czat{position:absolute;left:0;right:0;bottom:0;height:21vh;padding:4vh 1vh 1vh;display:flex;flex-direction:column;justify-content:flex-end;gap:.45vh;overflow:hidden;background:linear-gradient(#0000,#000b 45%);font-size:1.6vh;line-height:1.25;color:#fff;text-shadow:0 1px 2px #000}#t-czat b{font-weight:700;margin-right:.5em}#t-czat .on{color:#ffe9b0}
#t-stop{position:absolute;inset:0;display:grid;place-content:center;text-align:center;color:#fff;background:#0007;font-size:1.8vh}
#t-dzwoni{position:absolute;right:2.4vw;bottom:3vh;padding:.7em 1.1em;background:#0b0c0de6;border:1px solid #565a5e;border-radius:1em;font:1em "Segoe UI",system-ui,sans-serif;color:#fff;z-index:13;animation:t-drga .12s 10 alternate}#t-dzwoni b{color:#ffd98a}@keyframes t-drga{to{transform:translateX(5px)}}`;
const NICKI = ['kombajnista_zbych', 'pani_od_przyrki', 'gumofilc99', 'zupa_z_dyni', 'ciocia_halinka', 'traktor_marzen', 'nocny_portier', 'kisiel_wisniowy', 'bez_skarpet', 'wujek_z_osp', 'mala_mi_z_bloku', 'popcorn_solony', 'krzywy_plot', 'polonista_w_kapciach'];
export const ON = 'srodkowy_rzad'; // ten jeden widz
// kwestie; {…} podmieniane na prawdziwe dane z gry
const CZAT = {
  start: ['halo zacięło się komuś jeszcze?', '3:33 i stoi. klasyk', 'to nie u mnie, to u niego', 'odświeżyłem 40 razy, dalej kukurydza', 'może mu się bateria skończyła', 'jak bateria, to czemu LIVE', 'on tam jest już 19 godzin', 'jedzie ktoś po niego?'],
  oboz: ['O RUSZYŁO', 'wróciło!! czemu idzie tyłem do kamery', 'nowa bluza?', 'to nie jest Adamcy', 'kto trzyma kamerę?', 'ej on nas czyta', 'zapytajcie go, czy ma kanapki', 'idź do obozu, tam zostawił graty', 'kukurydza 10/10, fabuła też'],
  zdrapki: ['karmniki mają daszki z papy, on zawsze tak robił', 'jedna zdrapka mu nigdy nie wystarczyła', 'szukaj karmników, serio', 'te kreski na karmniku coś znaczą', 'kolejność cyfr = kreski, nie dziękuj', 'ten strach na środku stał wcześniej tak samo?', 'mam ciary i popcorn', 'mama kazała mi spać, ale nie zasnę', 'przy tym stole ktoś siedzi czy mi się wydaje', 'studnia nieee. tylko nie studnia', 'włącz jakąś muzykę', 'ktoś wie, kto nagrywa?', 'robię mapkę. kończy mi się kartka', 'to pole z góry ma być na 2 hektary. idziesz trzecią godzinę'],
  stodola: ['szopa z kłódką, no super', 'kto normalny wchodzi do szopy', 'ile tam karmników', 'on mówił, że zrobi jeszcze jeden', 'weź coś do cięcia', 'czemu na ścianie jest cały czas to samo', 'nas jest coraz mniej na czacie, zauważyliście?', 'nie wychodźcie ze streama. ci, co wyszli, nie odpisują'],
  krag: ['TO ON', 'Adamcy!!!', 'on nie mruga', 'tnij te łodygi', 'pal jest pusty', 'dlaczego pal jest pusty', 'przestań piłować, jak ucichnie', 'widzę was obu. skąd ja to widzę'],
  ucieczka: ['BIEGNIJ', 'światła! na południe!', 'nie oglądaj się', 'goni was', 'do auta do auta do auta', 'zostało nas troje', 'szybciej', 'widzę auto'],
  koniec: [],
  blisko: ['zgaś latarkę', 'stój. po prostu stój', 'cicho cicho cicho', 'czemu świerszcze przestały', 'nie ruszaj się', 'ON JEST OBOK', 'nie oddychaj'],
  stoi: ['czemu stoisz', 'halo, zacięło się znowu?', 'zasnął na stojąco', 'on tak stoi już {stoi} sekund', 'idź gdzieś, bo się boję'],
  swieci: ['zgaś to, widać cię z kosmosu', 'latarka = kolacja podana', 'ta latarka świeci prosto na niego'],
  zatoba: ['ZA TOBĄ', 'nie odwracaj się', 'kto to jest', 'ktoś stoi za tobą', 'powiedzcie mi, że to kukurydza', 'on macha'],
  gada: ['Cześć.', 'Obejrzałeś się {obejrzenia}. Widziałem każde.', 'U Ciebie jest teraz {godzina}.', 'Stałeś dziś łącznie {stania}. Ładnie stoisz.', 'Bateria w latarce: {bateria}%. Nie martw się.', 'Ten wóz przy wejściu nie jest już na chodzie.', 'Adamcy też najpierw szukał kogoś.', 'Zostawiłem Ci miejsce w środkowym rzędzie.', 'Złapałem Cię {zlapania}. Nie masz żalu?', 'Siedzisz prosto? Usiądź prosto.', 'Wieczór się udał. Wszyscy przyszli.', 'Wracasz do domu? To ładnie.'],
};
const razy = n => n === 1 ? 'raz' : `${n} razy`, los = a => a[Math.floor(Math.random() * a.length)];
export default async function (ctx) {
  const { THREE, zd } = ctx, W = 288, H = 512, ui = document.querySelector('#ui');
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  ui.insertAdjacentHTML('beforeend', `<div id="t-tel" aria-hidden="true"><div id="t-ekran"><canvas width="${W}" height="${H}"></canvas><div id="t-stop">3:33<br>Wznawianie obrazu…</div><div id="t-gora"><b>LIVE</b><span id="t-widz"></span><i></i></div><div id="t-czat"></div></div></div><div id="t-dzwoni" hidden><b>T</b> telefon wibruje</div>`);
  const tel = ui.querySelector('#t-tel'), g = tel.querySelector('canvas').getContext('2d'), czatEl = tel.querySelector('#t-czat'), widzEl = tel.querySelector('#t-widz'), stopEl = tel.querySelector('#t-stop'), dzwoniEl = ui.querySelector('#t-dzwoni'), zegar = tel.querySelector('i');
  const tekstura = new THREE.WebGLRenderTarget(W, H), kamera = new THREE.PerspectiveCamera(62, W / H, .1, 200); kamera.layers.enable(2);
  // sylwetka gracza: tylko na warstwie 2
  const cialo = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x2c313b, roughness: 1 }), skora = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 1 }), bryla = (geo, m, x, y, z, rodzic = cialo) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.layers.set(2); rodzic.add(o); return o; };
  const noga = new THREE.CapsuleGeometry(.085, .62, 4, 10).translate(0, -.38, 0), reka = new THREE.CapsuleGeometry(.06, .48, 4, 10).translate(0, -.27, 0);
  const tulow = bryla(new THREE.CapsuleGeometry(.2, .36, 6, 14).scale(1.12, 1, .72), mat, 0, 1.17, 0); bryla(new THREE.SphereGeometry(.125, 16, 12).scale(.92, 1.15, 1), skora, 0, 1.68, 0); bryla(new THREE.SphereGeometry(.145, 16, 12, 0, 7, 0, 2), mat, 0, 1.69, .02);
  const nogi = [bryla(noga, mat, -.11, .85, 0), bryla(noga, mat, .11, .85, 0)], rece = [bryla(reka, mat, -.27, 1.42, 0), bryla(reka, mat, .27, 1.42, 0)]; rece[1].rotation.x = 1.1; ctx.scena.add(cialo);

  const slad = []; let otwarty = false, klatkaDo = 0, czyta = false, dlaCzatu = 1, faza = 0, onDo = 60, cel = 333, ostWidz = 0; const patrz = new THREE.Vector3(), chce = new THREE.Vector3();
  const bufor = new Uint8Array(W * H * 4), obraz = g.createImageData(W, H), PLASKI = Uint8Array.from({ length: 256 }, (_, i) => Math.min(255, Math.round(i / 7) * 7));
  obraz.data.fill(255); g.fillStyle = '#0a0d0a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${30 + i / 3},${42 + i / 3},25,.5)`; g.lineWidth = 2 + i % 5; g.beginPath(); const x = (i * 47) % W; g.moveTo(x, H); g.quadraticCurveTo(x + 8, H / 2, x + (i % 9 - 4) * 9, 120 + (i * 31) % 160); g.stroke(); }
  /** Bloki 16×16, w których mało się zmieniło, czasem zostają stare: tak wygląda słaby zasięg. */
  function przepisz() {
    const d = obraz.data, tab = PLASKI, zle = Math.random() < .04;
    for (let by = 0; by < H; by += 16) for (let bx = 0; bx < W; bx += 16) {
      let r = 0; for (let k = 0; k < 6; k++) { const x = bx + (k * 5 + 1) % 16, y = by + (k * 7 + 2) % 16; r += Math.abs(tab[bufor[((H - 1 - y) * W + x) * 4 + 1]] - d[(y * W + x) * 4 + 1]); }
      if ((r < 45 && Math.random() < .7) || (zle && Math.random() < .5)) continue;
      for (let y = by; y < by + 16; y++) for (let x = bx; x < bx + 16; x++) { const s = ((H - 1 - (y & ~1)) * W + (x & ~1)) * 4, t = (y * W + x) * 4; d[t] = tab[bufor[s]]; d[t + 1] = tab[bufor[s + 1]]; d[t + 2] = tab[bufor[s + 2]]; }
    }
    g.putImageData(obraz, 0, 0);
  }
  function kierunek() { // podpowiedź dla zgubionych: po ścieżce do celu
    const c = ctx.stan.celPoz, p = ctx.gracz?.poz; if (!c || !p) return null; const t = ctx.swiat?.trasa?.(p.x, p.z, c.x, c.z), q = t?.find(a => Math.hypot(a.x - p.x, a.z - p.z) > 9) || c, dx = q.x - p.x, dz = q.z - p.z;
    let k = Math.atan2(-dx, -dz) - ctx.gracz.yaw; k = Math.atan2(Math.sin(k), Math.cos(k)); const a = Math.abs(k); return a < .6 ? 'prosto' : a > 2.4 ? 'zawróć' : k > 0 ? 'w lewo' : 'w prawo';
  }
  const dane = t => t.replace(/\{(\w+)\}/g, (_, k) => { const s = ctx.stan; return ({ stoi: Math.round(ctx.gracz?.bezruch || 0), obejrzenia: razy(s.obejrzenia || 0), godzina: new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }), stania: `${Math.floor((s.stania || 0) / 60)} min ${Math.round((s.stania || 0) % 60)} s`, bateria: Math.round((ctx.gracz?.latarka?.bateria ?? 1) * 100), zlapania: razy(s.zlapania || 0) })[k]; });
  const byly = new Set(); function losuj(k) { const l = (CZAT[k] || []).filter(t => !byly.has(t)); if (!l.length) return false; const t = l[k === 'gada' ? 0 : Math.floor(Math.random() * l.length)]; byly.add(t); tele.czat(k === 'gada' ? ON : los(NICKI), dane(t)); return true; }
  const tele = {
    kamera, tekstura, slad, cialo, tryb: 'zaciety', // 'zaciety' | 'zywy' | 'krzeslo' (statyw w kręgu)
    krzeslo: null, // {x, y, z, cx, cy, cz}: skąd i na co patrzy kamera na statywie
    get otwarty() { return otwarty; }, get widzowie() { return Math.round(cel); }, set widzowie(n) { cel = n; widzEl.textContent = `◉ ${n}`; },
    otworz(b = !otwarty) { if (b === otwarty) return; otwarty = b; tel.classList.toggle('jest', b); dzwoniEl.hidden = true; ctx.dzwiek?.graj?.('klik', { glos: .5 }); zd.emit('telefon', { otwarty: b }); },
    czat(nick, tekst) { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = nick; b.style.color = nick === ON ? '#e8c66a' : `hsl(${[...nick].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 360} 65% 72%)`; if (nick === ON) d.className = 'on'; d.append(b, tekst); czatEl.append(d); while (czatEl.children.length > 9) czatEl.firstChild.remove(); },
    dzwon() { ctx.dzwiek?.graj?.('wibracja'); if (!otwarty) { dzwoniEl.hidden = true; void dzwoniEl.offsetWidth; dzwoniEl.hidden = false; } },
    losuj, kierunek, wyczysc() { czatEl.replaceChildren(); },
    krok(dt) {
      const gr = ctx.gracz, s = ctx.stan; if (!gr?.poz) return; const p = gr.poz;
      // ślad gracza: kamera idzie jego własną drogą, więc nigdy nie wchodzi w łan ani w ścianę
      const o = slad.at(-1); if (!o || Math.hypot(o.x - p.x, o.z - p.z) > 6) { slad.length = 0; let a = gr.yaw || 0; for (let i = 0; i < 12; i++) { const b = (gr.yaw || 0) + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .52; if (ctx.swiat?.naSciezce?.(p.x + Math.sin(b) * 4.5, p.z + Math.cos(b) * 4.5)) { a = b; break; } } for (let d = 15; d > 0; d--) slad.push({ x: p.x + Math.sin(a) * d * .3, z: p.z + Math.cos(a) * d * .3 }); slad.push({ x: p.x, z: p.z }); kamera.position.set(slad[0].x, 2.2, slad[0].z); patrz.set(p.x, 1.3, p.z); }
      else if (Math.hypot(o.x - p.x, o.z - p.z) > .3) { slad.push({ x: p.x, z: p.z }); if (slad.length > 60) slad.shift(); }
      const v = Math.hypot(gr.predkosc?.x ?? gr.predkosc ?? 0, gr.predkosc?.z ?? 0); faza += v * dt * 2.4; const w = Math.sin(faza) * Math.min(.6, v * .2); nogi[0].rotation.x = w; nogi[1].rotation.x = -w; rece[0].rotation.x = -w * .8; cialo.position.set(p.x, (p.y || 0) - (gr.kuca ? .35 : 0), p.z); cialo.rotation.y = gr.yaw || 0; tulow.rotation.x = gr.bieg ? -.2 : 0;
      if (tele.tryb === 'krzeslo' && tele.krzeslo) { const k = tele.krzeslo; kamera.position.set(k.x, k.y, k.z); kamera.lookAt(k.cx, k.cy, k.cz); }
      else { let i = slad.length - 1, dl = 0; while (i > 0 && dl < 4.5) { dl += Math.hypot(slad[i].x - slad[i - 1].x, slad[i].z - slad[i - 1].z); i--; } chce.set(slad[i].x, (p.y || 0) + 2.2, slad[i].z); const l = 1 - Math.exp(-dt * 2.5); kamera.position.lerp(chce, l); kamera.position.y += Math.sin(ctx.czas * 1.3) * .002; patrz.lerp(chce.set(p.x, (p.y || 0) + 1.25, p.z), 1 - Math.exp(-dt * 5)); kamera.lookAt(patrz); }
      stopEl.hidden = tele.tryb !== 'zaciety';
      if (otwarty && tele.tryb !== 'zaciety' && !czyta && ctx.czas >= klatkaDo && ctx.klatka) { klatkaDo = ctx.czas + 1 / 15; czyta = true; ctx.renderer.readRenderTargetPixelsAsync(tekstura, 0, 0, W, H, bufor).then(przepisz).catch(e => { if (!tele.blad2) console.error('telefon', e); tele.blad2 = 1; }).finally(() => czyta = false); }
      if (gr.bezruch > 0) s.stania = (s.stania || 0) + dt;
      if (ctx.czas > ostWidz) { ostWidz = ctx.czas + 2.5; const n = tele.widzowie; if (n > 1) widzEl.textContent = `◉ ${Math.max(1, n + Math.round((Math.random() - .5) * n * .03))}`; zegar.textContent = '3:33'; }
      // czat
      if (s.akt === 'koniec') return; dlaCzatu -= dt; onDo -= dt; if (dlaCzatu > 0) return; dlaCzatu = 2.5 + Math.random() * 5;
      const d = ctx.postacie?.dziad, blisko = d && d.stan !== 'pal' && d.stan !== 'ukryty' && d.dystans < 14; if (blisko) { dlaCzatu = 1.6 + Math.random() * 2; if (gr.latarka?.wl && losuj('swieci')) return; if (losuj('blisko')) return; }
      if (otwarty && onDo < 0 && (s.zdrapki?.length || 0) > 0) { onDo = 45 + Math.random() * 40; if (losuj('gada')) return; }
      if (gr.bezruch > 25 && losuj('stoi')) return;
      if (s.zgubiony) { const k = kierunek(); if (k) { s.zgubiony = false; tele.czat(los(NICKI), k === 'zawróć' ? 'nie tędy, zawróć' : k === 'prosto' ? 'dobrze idziesz, prosto' : `skręć ${k}, stamtąd bliżej`); return; } }
      if (otwarty || Math.random() < .3) losuj(s.akt);
    },
  };
  tele.widzowie = 333;
  addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat && !ctx.pauza && !ctx.ui?.scenka && !ctx.ui?.modal) tele.otworz(); });
  zd.on('akt', ({ akt }) => { tele.widzowie = { start: 333, oboz: 301, zdrapki: 214, stodola: 61, krag: 13, ucieczka: 3, koniec: 1 }[akt] ?? cel; if (akt !== 'start' && akt !== 'koniec' && akt !== 'krag') tele.tryb = 'zywy'; });
  return tele;
}
