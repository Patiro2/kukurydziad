// Minigry: zdrapka, kłódka, piłowanie. Świat w tym czasie działa dalej. Umowa: ../SPOILERY.md
const CSS = `.m-gra{text-align:center;text-shadow:0 0 .4em #000,0 1px 2px #000}.m-gra canvas{display:block;height:min(62vh,640px);cursor:grab;box-shadow:0 1em 3em #000c;transform:rotate(1deg)}.m-gra p{margin:.9em 0 0;font-size:1.1em}
.m-klodka{width:24em;padding:2em 2em 1.4em;background:linear-gradient(100deg,#4a4438,#77705e 40%,#3d382e);border-radius:.8em .8em 1.4em 1.4em;box-shadow:0 1em 3em #000c,inset 0 0 2em #000a;position:relative;margin:7em auto 0}.m-klodka:before{content:"";position:absolute;left:22%;right:22%;top:-6.4em;height:7em;border:1.5em solid #6d6757;border-bottom:0;border-radius:7em 7em 0 0;z-index:-1}
.m-kolka{display:flex;justify-content:center;gap:1em}.m-kolko{width:4.4em;height:7.6em;background:linear-gradient(#0c0a07,#38301f 45%,#38301f 55%,#0c0a07);border-radius:.4em;display:flex;flex-direction:column;overflow:hidden}
#ui .m-kolko button{flex:1;background:none;border:0;color:#a89a72;cursor:pointer;font-size:1.1em}.m-kolko button:hover,.m-kolko button:focus-visible{color:#fff;outline:0}.m-kolko b{font:700 3em/1 "Courier New",monospace;color:#efe3bd}.m-kolko small{color:#201a10;text-shadow:none}
.m-kreski{display:flex;justify-content:center;gap:1em;margin-bottom:.4em}.m-kreski span{width:4.4em;font-weight:700;color:#15100a;text-shadow:0 1px #a59b80;font-size:1em;letter-spacing:.1em}
#ui .m-klodka .m-pociagnij{margin-top:1em;padding:.4em 1.6em;background:#1c170e;border:1px solid #a89a72;color:#efe3bd;cursor:pointer}#ui .m-klodka .m-pociagnij:hover,#ui .m-klodka .m-pociagnij:focus-visible{background:#efe3bd;color:#1c170e}
.m-drga{animation:m-drga .25s}@keyframes m-drga{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}`;
export const RZYM = ['', 'I', 'II', 'III'];
export default function (ctx) {
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  const div = (klasa, html = '') => { const d = document.createElement('div'); d.className = klasa; d.innerHTML = html; return d; };
  const m = {
    aktywna: null, // do testów: {zdrap(), ustaw(kod)}
    /** → true po zdrapaniu, false po zamknięciu wcześniej. wygrana: tekst zamiast cyfry. */
    zdrapka({ cyfra, kreski, wygrana }) {
      return new Promise(f => {
        const d = div('m-gra'), c = document.createElement('canvas'), W = c.width = 460, H = c.height = 640, g = c.getContext('2d'), folia = document.createElement('canvas'); folia.width = W; folia.height = H; const h = folia.getContext('2d', { willReadFrequently: true });
        d.append(c); const opis = document.createElement('p'); opis.textContent = 'Trzymaj lewy przycisk myszy i drap. F: latarka, Esc: odłóż'; d.append(opis);
        const P = { x: 60, y: 285, w: 340, h: 250 };
        const kartka = () => {
          g.fillStyle = '#b98a2e'; g.fillRect(0, 0, W, H); const gr = g.createRadialGradient(W / 2, 170, 20, W / 2, 200, 420); gr.addColorStop(0, '#f0d98a'); gr.addColorStop(1, '#8a4f1a'); g.fillStyle = gr; g.fillRect(12, 12, W - 24, H - 24);
          g.strokeStyle = '#5a2412'; g.lineWidth = 3; g.strokeRect(22, 22, W - 44, H - 44); g.textAlign = 'center'; g.fillStyle = '#5a1f10'; g.font = '700 62px Georgia'; g.fillText('Złoty Kłos', W / 2, 105); g.font = 'italic 21px Georgia'; g.fillText('zdrapka dożynkowa', W / 2, 138);
          for (let s = -1; s < 2; s++) for (let i = 0; i < 7; i++) for (const k of [-1, 1]) { g.save(); g.translate(W / 2 + s * 95 + k * 9, 172 + i * 12); g.rotate(k * .5); g.beginPath(); g.ellipse(0, 0, 5, 11, 0, 0, 7); g.fill(); g.restore(); }
          g.fillStyle = '#efe5c4'; g.fillRect(P.x, P.y, P.w, P.h); g.fillStyle = '#2b1a10';
          if (wygrana) { g.font = '700 30px Georgia'; g.fillText('WYGRAŁEŚ:', W / 2, P.y + 80); g.font = 'italic 32px Georgia'; wygrana.split('\n').forEach((t, i) => g.fillText(t, W / 2, P.y + 135 + i * 40)); }
          else { g.font = '700 170px Georgia'; g.fillText(cyfra, W / 2, P.y + 165); g.font = '700 40px Georgia'; g.fillText(RZYM[kreski].split('').join(' '), W / 2, P.y + 225); }
          g.font = '17px Georgia'; g.fillText('Graj uczciwie. Pole pamięta.', W / 2, 590); g.drawImage(folia, 0, 0);
        };
        h.fillStyle = '#8f8f8a'; h.fillRect(P.x, P.y, P.w, P.h); for (let i = 0; i < 2600; i++) { h.fillStyle = Math.random() < .5 ? '#a5a5a033' : '#6c6c6855'; h.fillRect(P.x + Math.random() * P.w, P.y + Math.random() * P.h, 3, 2); } h.fillStyle = '#5f5f5b'; h.font = '700 34px Georgia'; h.textAlign = 'center'; h.fillText('ZDRAP TUTAJ', W / 2, P.y + 137); h.globalCompositeOperation = 'destination-out'; h.lineCap = 'round'; h.lineWidth = 34;
        let gotowe = false, petla = null, cichoOd = 0, ost = null, ruchow = 0;
        const odsloniete = () => { const a = h.getImageData(P.x, P.y, P.w, P.h).data; let n = 0, w = 0; for (let i = 3; i < a.length; i += 116) { w++; if (a[i] < 60) n++; } return n / w; };
        const drap = (x, y, x0 = x, y0 = y) => {
          h.beginPath(); h.moveTo(x0, y0); h.lineTo(x + .01, y); h.stroke(); kartka(); if (x < P.x || x > P.x + P.w || y < P.y || y > P.y + P.h) return;
          petla ??= ctx.dzwiek?.petla?.('zdrapka', { glos: .6 }); clearTimeout(cichoOd); cichoOd = setTimeout(cicho, 120); ctx.gracz?.dodajHalas?.(.22);
          if (!gotowe && (++ruchow % 4 === 0) && odsloniete() > .55) { gotowe = true; h.clearRect(0, 0, W, H); kartka(); opis.textContent = 'Kliknij albo naciśnij E, żeby schować'; }
        };
        const cicho = () => { petla?.stop?.(.1); petla = null; };
        const xy = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
        c.onpointerdown = e => { if (gotowe) return o.zamknij(true); ost = xy(e); c.setPointerCapture(e.pointerId); drap(...ost); }; c.onpointermove = e => { if (!ost || gotowe) return; const p = xy(e); drap(...p, ...ost); ost = p; }; c.onpointerup = c.onpointercancel = () => { ost = null; };
        kartka(); const o = ctx.ui.otworz(d, { klawisze: e => gotowe && (e.code === 'KeyE' || e.code === 'Space') && o.zamknij(true), zamknieto: () => { clearTimeout(cichoOd); cicho(); m.aktywna = null; f(gotowe); } });
        m.aktywna = { zdrap(ile = 1) { for (let y = P.y + 12; y < P.y + P.h * ile; y += 24) drap(P.x + P.w - 5, y, P.x + 5, y); }, zamknij: () => o.zamknij(gotowe), get gotowe() { return gotowe; } };
      });
    },
    /** kod: [c1,c2,c3]; znane: zebrane numery zdrapek 1…3 → true, gdy otwarta */
    klodka(kod, znane = [1, 2, 3]) {
      return new Promise(f => {
        const d = div('m-gra', `<div class="m-klodka"><div class="m-kreski"><span>I</span><span>II</span><span>III</span></div><div class="m-kolka">${[0, 1, 2].map(i => `<div class="m-kolko"><button data-i="${i}" data-o="1" aria-label="kółko ${i + 1} w górę">▲</button><b>0</b><button data-i="${i}" data-o="-1" aria-label="kółko ${i + 1} w dół">▼</button></div>`).join('')}</div><button class="m-pociagnij">Pociągnij</button></div><p></p>`);
        d.querySelector('p').textContent = 'Ze zdrapek: ' + [1, 2, 3].map(n => `${RZYM[n]} to ${znane.includes(n) ? kod[n - 1] : '?'}`).join(', ') + '. Kręć kółkiem myszy albo klikaj. F: latarka, Esc: odejdź';
        const w = [0, 0, 0], b = d.querySelectorAll('.m-kolko b'), kolka = d.querySelectorAll('.m-kolko');
        const krec = (i, o) => { w[i] = (w[i] + o + 10) % 10; b[i].textContent = w[i]; ctx.dzwiek?.graj?.('klodka-krec', { glos: .6 }); ctx.gracz?.dodajHalas?.(.2); };
        const sprawdz = () => { if (w.every((c, i) => c === kod[i])) { ctx.dzwiek?.graj?.('klodka-otwarta'); otwarta = true; o.zamknij(true); } else { ctx.dzwiek?.graj?.('klik'); const k = d.firstChild; k.classList.remove('m-drga'); void k.offsetWidth; k.classList.add('m-drga'); } };
        let otwarta = false, wybrane = 0; d.onclick = e => { const t = e.target.closest('button'); if (!t) return; t.dataset.i ? krec(+t.dataset.i, +t.dataset.o) : sprawdz(); };
        kolka.forEach((k, i) => k.addEventListener('wheel', e => { e.preventDefault(); krec(i, e.deltaY < 0 ? 1 : -1); }, { passive: false }));
        const o = ctx.ui.otworz(d, { klawisze: e => { if (/^(Digit|Numpad)\d$/.test(e.code)) { krec(wybrane, +e.code.slice(-1) - w[wybrane]); wybrane = (wybrane + 1) % 3; } else if (e.code === 'KeyE') sprawdz(); }, zamknieto: () => { m.aktywna = null; f(otwarta); } });
        m.aktywna = { ustaw(k) { k.forEach((c, i) => krec(i, c - w[i])); }, sprawdz, zamknij: () => o.zamknij(false) };
      });
    },
    /** Pola do ui.interakcja: trzymanie E z postępem, który zostaje, i z hałasem. */
    pilowanie(s = 6) {
      let petla = null;
      return { trzymaj: s, pamietaj: true, postep(p, dt) { petla ??= ctx.dzwiek?.petla?.('pila', { glos: .8 }); ctx.gracz?.dodajHalas?.(.9); ctx.gracz?.wstrzasnij?.(.02, .1); }, puszczono() { petla?.stop?.(.1); petla = null; } };
    },
  };
  return m;
}
