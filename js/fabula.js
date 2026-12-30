// Fabuła: akty 1–7, interakcje, notatki, smaczki, odrodzenie, finał. Umowa: ../SPOILERY.md
import minigryF, { RZYM } from './minigry.js';
import { ON } from './telefon.js';
const TAB = { auto: { x: 0, z: 76, r: 6 }, oboz: { x: -4, z: 42, r: 6 }, przyczepa: { x: -52, z: 24, r: 7 }, stol: { x: 48, z: 30, r: 8 }, studnia: { x: -44, z: -34, r: 6 }, stodola: { x: 34, z: -44, r: 11 }, krag: { x: 0, z: -6, r: 8 } };
export const AKTY = ['start', 'oboz', 'zdrapki', 'stodola', 'krag', 'ucieczka', 'koniec'];
const SLOWA = ['Zero', 'Jedynka', 'Dwójka', 'Trójka', 'Czwórka', 'Piątka', 'Szóstka', 'Siódemka', 'Ósemka', 'Dziewiątka'], KARMNIKI = ['', 'przyczepa', 'stol', 'studnia'], GDZIE = ['', 'przy starej przyczepie na zachodzie', 'przy stole dożynkowym na wschodzie', 'przy studni na północnym zachodzie'];
const NOTATKI = {
  zasady: { styl: 'reka', tytul: 'ZASADY POLA (spisał Adamcy, 24h w kukurydzy, godz. 14)', tresc: 'Miejscowi śpiewają o Dziadzie wyliczankę:\n„Stary Dziad już mocno śpi, stary Dziad już mocno śpi.\nMy się go boimy, na palcach chodzimy.\nJak się zbudzi, to nas wsadzi.”\n\n1. Gdy świerszcze milkną, on słucha.\n2. Zgaś światło. Stój. Nie oddychaj za głośno.\n3. Kanapki z serem są w niebieskiej torbie. Nie ruszać.\n4. Kanapek z serem już nie ma. Nie ja je zjadłem.' },
  podanie: { styl: 'druk', tytul: 'Z KRONIKI GMINNEJ, O POLU „DZIADOWE”', tresc: 'Gospodarz obiecał strachowi na wróble, że po żniwach wróci po niego i weźmie go do domu. Nie wrócił.\n\nOdtąd, kto wejdzie w łan w noc po dożynkach, tego Dziad „sadzi”. Posadzony siedzi, patrzy i nie wie, że siedzi. Myśli, że wrócił do domu.\n\nDopisek ołówkiem: Dziad jest prawie ślepy. Światło jednak widzi.' },
  karmniki: { styl: 'reka', tytul: 'Karmniki, plan', tresc: 'Karmnik 1: gotowy, wyszedł krzywo, wróbel nie narzeka.\nKarmnik 2: gotowy.\nKarmnik 3: gotowy.\nKarmnik 4: nie pamiętam, żebym go robił.\nKarmnik 5–61: jak wyżej.\n\nRęce same chodzą. Dziadek siedzi obok i mówi, że ładnie.\nMój dziadek mieszka na Mazurach.' },
  ostatnia: { styl: 'reka', tytul: '', tresc: 'Jeśli to czytasz, to znaczy, że czytasz.\n\nPrzyszedł kolega. Szedł ścieżką i świecił latarką.\nObserwowałem go z krzesła, na ekranie.\nBardzo ładnie szedł.\n\nMówiłem mu, żeby się nie odwracał, ale on mnie nie słyszy, bo ja jeszcze tego nie powiedziałem.' },
};
/** Stara fotografia: trzy rzędy, wieniec, w środkowym rzędzie ktoś w kratę. zGraczem: obok niego przybył ktoś z telefonem. */
export function zdjecie1921(zGraczem) {
  const c = document.createElement('canvas'), W = c.width = 1000, H = c.height = 680, g = c.getContext('2d'); let z = 1921; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const t = g.createLinearGradient(0, 0, 0, H); t.addColorStop(0, '#b9a37b'); t.addColorStop(.45, '#94805a'); t.addColorStop(1, '#5c4a2e'); g.fillStyle = t; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) { const x = r() * W, y = 250 + r() * 60; const o = r() * 45; g.strokeStyle = `rgba(${62 + o},${49 + o * .85},${29 + o * .55},.7)`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 20, y - 80, x + (r() - .5) * 60, y - 120 - r() * 60); g.stroke(); }
  g.fillStyle = '#3a2e1c'; g.fillRect(495, 0, 9, 200); g.fillRect(430, 62, 140, 7); g.beginPath(); g.ellipse(500, 40, 34, 9, 0, 0, 7); g.rect(484, 8, 32, 32); g.fill(); // na horyzoncie pusty krzyż pala z kapeluszem
  if (zGraczem) { g.fillStyle = '#94805a'; g.fillRect(455, 0, 38, 60); g.fillRect(507, 0, 40, 60); g.fillStyle = '#ab9670'; g.fillRect(455, 0, 92, 58); g.fillStyle = '#3a2e1c'; g.fillRect(495, 20, 9, 60); }
  function osoba(x, y, s, { krata, telefon, kobieta } = {}) {
    const kol = 45 + r() * 40, sk = 172 + r() * 25; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = `rgb(${kol + 12},${kol},${kol * .7})`; g.beginPath(); g.moveTo(-52, 190); g.quadraticCurveTo(-60, 42, -20, 34); g.lineTo(20, 34); g.quadraticCurveTo(60, 42, 52, 190); g.fill();
    if (krata) { g.save(); g.clip(); g.fillStyle = '#a58d64'; g.fillRect(-60, 30, 120, 170); g.fillStyle = 'rgba(45,30,16,.6)'; for (let i = -60; i < 60; i += 24) g.fillRect(i, 30, 11, 170); for (let i = 30; i < 200; i += 24) g.fillRect(-60, i, 120, 11); g.restore(); }
    if (telefon) { g.fillStyle = '#2b2620'; g.beginPath(); g.ellipse(0, 6, 37, 42, 0, 0, 7); g.fill(); }
    g.fillStyle = `rgb(${sk},${sk * .86},${sk * .64})`; g.fillRect(-9, 22, 18, 18); g.beginPath(); g.ellipse(0, 2, 24, 31, 0, 0, 7); g.fill(); g.fillStyle = '#3b2c1b'; const u = krata || telefon ? 4.4 : 3; for (const k of [-9, 9]) { g.beginPath(); g.ellipse(k, -3, u, u * .8, 0, 0, 7); g.fill(); } g.fillRect(-1, 2, 2, 8); g.strokeStyle = '#4a3521'; g.lineWidth = 2; g.beginPath(); if (krata) g.arc(0, 9, 10, .25, 2.9); else { g.moveTo(-7, 17); g.lineTo(7, 17); } g.stroke();
    if (kobieta) { g.fillStyle = '#cdbd98'; g.beginPath(); g.arc(0, -4, 31, Math.PI, 0); g.quadraticCurveTo(34, 26, 16, 36); g.quadraticCurveTo(26, 0, 0, -20); g.quadraticCurveTo(-26, 0, -16, 36); g.quadraticCurveTo(-34, 26, -31, -4); g.fill(); } else if (krata) { g.fillStyle = '#4b3520'; g.beginPath(); g.ellipse(0, -21, 25, 15, 0, Math.PI, 0); g.fill(); } else if (!telefon) { g.fillStyle = '#33281a'; g.beginPath(); g.ellipse(0, -21, 34, 7, 0, 0, 7); g.fill(); g.fillRect(-20, -42, 40, 20); }
    if (telefon) { g.fillStyle = '#efe6c9'; g.shadowColor = '#fff3c8'; g.shadowBlur = 22; g.fillRect(8, 50, 20, 34); g.shadowBlur = 0; } g.restore(); }
  for (let i = 0; i < 9; i++) osoba(100 + i * 100 + r() * 16, 235 + r() * 14, .95, { kobieta: i % 3 === 1 }); for (let i = 0; i < 8; i++) osoba(115 + i * 110 + r() * 8, 340 + r() * 10, 1.12, { krata: i === 4, telefon: zGraczem && i === 3, kobieta: i % 4 === 2 }); for (let i = 0; i < 6; i++) osoba(140 + i * 145, 460 + r() * 10, 1.25, { kobieta: i % 2 === 0 });
  g.strokeStyle = '#d2b670'; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; g.lineWidth = 3; g.beginPath(); g.moveTo(500 + Math.cos(a) * 58, 575 + Math.sin(a) * 58); g.lineTo(500 + Math.cos(a + .25) * 88, 575 + Math.sin(a + .25) * 88); g.stroke(); }
  const w = g.createRadialGradient(W / 2, H / 2, 220, W / 2, H / 2, 640); w.addColorStop(0, '#0000'); w.addColorStop(1, '#1d1206dd'); g.fillStyle = w; g.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { g.fillStyle = r() < .5 ? '#fff1' : '#0002'; g.fillRect(r() * W, r() * H, 2, 2); } g.strokeStyle = '#efe4c455'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 190, y + (r() - .5) * 190); g.stroke(); }
  g.fillStyle = '#efe4c4'; g.font = 'italic 27px Georgia'; g.fillText('Dożynki, 1921', 36, H - 30); return c;
}

export default async function (ctx) {
  const { THREE, zd, stan, q } = ctx, V = (x, y, z) => new THREE.Vector3(x, y, z), ui = ctx.ui, mini = minigryF(ctx);
  Object.assign(stan, { akt: 'start', zdrapki: [], kod: [0, 0, 0].map(() => Math.floor(Math.random() * 10)), pila: false, smaczki: [], zlapania: 0, czas: 0, bezpieczne: { x: 0, z: 71, yaw: 0 }, obrazy: 0 });
  const m = k => ctx.swiat?.MIEJSCA?.[k] || TAB[k], rek = n => ctx.swiat?.rekwizyty?.[n], g = () => ctx.gracz, D = () => ctx.postacie?.dziad, A = () => ctx.postacie?.adamcy, graj = (n, o) => ctx.dzwiek?.graj?.(n, o), odl = p => Math.hypot(p.x - g().poz.x, p.z - g().poz.z);
  const w = {}, kolejka = []; // w: flagi fabuły
  const za = (s, f, trwa) => kolejka.push({ t: ctx.czas + s, f, trwa }); // trwa: zmiana aktu tego nie kasuje
  const mow = (kto, tekst, s = 4, glos, poz) => { ui.napis?.(tekst, s, { kto }); if (glos) graj(glos, poz ? { poz } : {}); }, ja = (t, s) => mow('', t, s);
  const postep = () => { w.ostPostep = ctx.czas; stan.zgubiony = false; };
  const tuJestBezpiecznie = () => { const p = g().poz; stan.bezpieczne = { x: p.x, z: p.z, yaw: g().yaw || 0 }; };
  const smaczek = (n, tekst) => { if (stan.smaczki.includes(n)) return; stan.smaczki.push(n); ui.napis?.(tekst, 5.5, { kto: `Ślad po Adamcym ${stan.smaczki.length} / 7` }); };
  const przed = a => AKTY.indexOf(stan.akt) < AKTY.indexOf(a);

  // ——— cele: zawsze wiadomo, co robić i gdzie (celPoz prowadzi podpowiedzi czatu)
  function cel() {
    const brak = [1, 2, 3].filter(n => !stan.zdrapki.includes(n)), a = stan.akt; let t, p;
    if (a === 'start') [t, p] = ['Wejdź w kukurydzę i znajdź Adamcego', m('oboz')];
    if (a === 'oboz') [t, p] = [!w.zasady || !w.nagranie ? 'Dojdź do obozu Adamcego' + (w.zasady ? ' i włącz nagranie na laptopie' : w.nagranie ? ' i przeczytaj jego kartkę' : '') : 'Zgaś latarkę (F) i stój bez ruchu', m('oboz')];
    if (a === 'zdrapki') { const bl = brak.slice().sort((x, y) => odl(m(KARMNIKI[x])) - odl(m(KARMNIKI[y])))[0]; [t, p] = [`Znajdź karmniki ze zdrapkami (${stan.zdrapki.length} / 3). Najbliższy: ${GDZIE[bl]}`, m(KARMNIKI[bl])]; }
    if (a === 'stodola') [t, p] = [!w.otwarta ? 'Otwórz kłódkę szopy na północnym wschodzie' : !stan.pila ? 'Znajdź w szopie coś, czym da się ciąć' : 'Wyjdź z szopy', m('stodola')];
    if (a === 'krag') [t, p] = [odl(m('krag')) > m('krag').r + 3 ? 'Idź na środek pola, do pala' : `Przepiłuj łodygi (${stan.lodygi || 0} / 3). Gdy świerszcze milkną: przestań i stój`, m('krag')];
    if (a === 'ucieczka') [t, p] = ['Biegnij na południe, do świateł Malucha!', m('auto')];
    stan.celPoz = p; if (t !== w.cel) ui.cel?.(w.cel = t || null);
  }

  // ——— wejścia w akty; każde ustawia świat od nowa, więc działa też ?akt=…
  const WEJSCIE = {
    start() { ctx.swiat?.swiatlaAuta?.(true); za(2.5, () => ctx.telefon?.dzwon?.()); za(4, () => ja('Stream Adamcego. Obraz stoi od 3:33, a on dalej jest na żywo.', 6)); za(11, () => ja('Auto zostawiam na światłach. Wejdę, znajdę go i wracamy.', 5)); },
    oboz() { ctx.swiat?.zamknij?.('wejscie'); ctx.swiat?.swiatlaAuta?.(false); tuJestBezpiecznie(); za(1, () => ctx.telefon?.dzwon?.()); },
    zdrapki() { if (stan.zdrapki.length > 2) return akt('stodola'); za(3, () => ja('Trzy karmniki, trzy cyfry. Pal ze strachem widać zewsząd, nie zgubię się.', 6)); },
    stodola() { za(6, () => ja('Mam trzy cyfry. Kreski to kolejność. Szopa jest na północnym wschodzie.', 6)); },
    krag() { ctx.swiat?.otworz?.('krag'); const k = rek('krzeslo_krag'), p = k ? k.getWorldPosition(V(0, 0, 0)) : m('krag'), ry = Math.atan2(m('auto').x - p.x, m('auto').z - p.z); w.krzeslo = { x: p.x, z: p.z, ry }; A()?.tylkoTelefon?.(false); A()?.siedzi?.(p.x, p.z, ry);
      if (ctx.telefon) ctx.telefon.krzeslo = { x: p.x + Math.sin(ry + .35) * 2.4, y: 1.35, z: p.z + Math.cos(ry + .35) * 2.4, cx: p.x, cy: .5, cz: p.z }; stan.lodygi = 0; const d = D(); if (d) d.poziom = 3; za(5, () => { const e = D(); if (!e || e.stan === 'pal' || e.stan === 'ukryty') e?.obudz?.(); }); za(2, () => ja('Łan na środku się rozstąpił. Tam ktoś siedzi.', 5)); },
    ucieczka() { ctx.swiat?.otworz?.('wejscie'); ctx.swiat?.swiatlaAuta?.(true); D()?.znik?.(); A()?.wstan?.(); tuJestBezpiecznie(); mow('Adamcy', 'Stary… która godzina?', 4, 'glos-godzina', A()?.obiekt?.position);
      za(4.5, () => ja('Trzecia trzydzieści trzy. Wstawaj, idziemy.', 3)); za(6.5, () => { A()?.idz?.(true); graj('dziad-krzyk', { poz: V(m('krag').x, 3, m('krag').z - 12) }); D()?.gon?.(); w.gon = true; }); za(8.5, () => mow('Adamcy', 'Nie oglądaj się! Leć na światła!', 4, 'glos-bieg1', A()?.obiekt?.position)); za(18, () => mow('Adamcy', 'On jest za nami, prawda? Nie mów mi. Nie mów mi!', 5, 'glos-bieg2', A()?.obiekt?.position)); za(28, () => mow('Adamcy', 'Zostawiłem tam karmnik! Dobra, nieważne, biegnij!', 5, 'glos-bieg3', A()?.obiekt?.position)); },
    koniec: final,
  };
  function akt(a) { stan.akt = a; kolejka.splice(0, kolejka.length, ...kolejka.filter(k => k.trwa)); w.cel = ''; postep(); WEJSCIE[a]?.(); if (stan.akt !== a) return; zd.emit('akt', { akt: a }); cel(); }

  // ——— interakcje
  const I = o => ui.interakcja?.(o), notka = (n, co) => ui.notatka({ ...NOTATKI[n] }).then(() => { postep(); co?.(); });
  const poObozie = () => { cel(); if (!w.zasady || !w.nagranie || w.gra || w.lekcja || !przed('zdrapki')) return; w.lekcja = true; tuJestBezpiecznie(); ctx.strachy?.spokoj?.(90);
    za(3, () => { ja('Świerszcze ucichły.', 3); graj('trzask-galaz', { poz: V(m('oboz').x + 9, .3, m('oboz').z - 9) }); const d = D(); if (d) { d.poziom = 0; d.wizyta ? d.wizyta() : d.obudz?.(); } }); za(7, () => ja('Kartka mówi: zgaś światło i stój.', 5));
    w.lekcjaDo = ctx.czas + 45; };
  I({ obj: () => rek('notatka1'), poz: () => m('oboz'), r: 2.2, tekst: 'Przeczytaj kartkę Adamcego', warunek: () => !w.zasady || w.nagranie, akcja: () => notka('zasady', () => { w.zasady = true; poObozie(); }) });
  I({ obj: () => rek('laptop'), poz: () => m('oboz'), r: 2.2, tekst: 'Włącz nagranie', warunek: () => !w.gra, akcja() {
    w.gra = w.nagranie = true; postep(); const poz = rek('laptop')?.getWorldPosition(V(0, 0, 0)); mow('Nagranie Adamcego', 'No siema wszystkim, trzecia trzydzieści trzy, siedzimy w kukurydzy, bajka. Czekajcie. Czemu świerszcze przestały?', 9, 'glos-start', poz);
    za(11, () => mow('Nagranie Adamcego', 'Powiesiłem trzy karmniki. Pod każdym zdrapka, pod zdrapką cyfra. To do kłódki w stodole.', 8, 'glos-oboz', poz)); za(19, () => mow('Nagranie Adamcego', 'Jak znowu ucichną świerszcze, gasić światło i stać. On nie widzi. On słucha.', 7)); za(27, () => { w.gra = false; poObozie(); }); cel(); } });
  I({ obj: () => rek('notatka2'), poz: () => null, r: 2.2, tekst: 'Przeczytaj', akcja: () => notka('podanie') }); I({ obj: () => rek('notatka3'), poz: () => null, r: 2.2, tekst: 'Przeczytaj', akcja: () => notka('karmniki') }); I({ obj: () => rek('notatka4'), poz: () => null, r: 2.2, tekst: 'Przeczytaj', akcja: () => notka('ostatnia') });

  for (const n of [1, 2, 3]) I({ obj: () => rek('karmnik' + n), poz: () => m(KARMNIKI[n]), r: 2.3, tekst: 'Weź zdrapkę z karmnika', warunek: () => !stan.zdrapki.includes(n) && stan.akt !== 'start' && przed('krag'), async akcja() {
    smaczek('karmnik', 'Karmnik jego roboty. Daszek z papy, wejście akurat na wróbla.'); tuJestBezpiecznie(); if (!await mini.zdrapka({ cyfra: stan.kod[n - 1], kreski: n }) || stan.zdrapki.includes(n)) return;
    stan.zdrapki.push(n); postep(); tuJestBezpiecznie(); const ile = stan.zdrapki.length, d = D(); za(.4, () => ja(`${SLOWA[stan.kod[n - 1]]}. I ${['', 'jedna kreska wypalona', 'dwie kreski wypalone', 'trzy kreski wypalone'][n]} pod daszkiem.`, 4)); zd.emit('zdrapka', { nr: n, cyfra: stan.kod[n - 1] });
    if (d) { d.poziom = Math.min(ile, 2); if (stan.akt !== 'oboz' && (d.stan === 'pal' || d.stan === 'ukryty')) d.obudz?.(); } if (ile === 3 && stan.akt === 'zdrapki') za(1, () => akt('stodola')); else cel(); } });
  I({ obj: () => rek('karmnik2'), poz: () => m('stol'), r: 2.3, tekst: () => w.bonus ? 'Zdrap wygraną jeszcze raz' : 'Na odwrocie jest jeszcze jedna zdrapka', warunek: () => stan.zdrapki.includes(2) && przed('ucieczka'), async akcja() { if (await mini.zdrapka({ kreski: 0, wygrana: 'jeszcze jedną\nzdrapkę' })) { w.bonus = true; smaczek('zdrapka', '„Wygrałeś: jeszcze jedną zdrapkę”. On by tu stał do rana.'); } } });

  I({ obj: () => rek('klodka'), poz: () => ({ x: m('stodola').x, z: m('stodola').z + 4.3 }), r: 2.3, tekst: () => stan.zdrapki.length < 3 ? 'Kłódka na trzy cyfry' : 'Otwórz kłódkę', warunek: () => !w.otwarta && stan.akt !== 'start', async akcja() {
    if (stan.zdrapki.length < 3) return ja(`Trzy cyfry. Mam ${['zero', 'jedną', 'dwie'][stan.zdrapki.length]}. Reszta jest w zdrapkach przy karmnikach.`, 4); tuJestBezpiecznie(); if (!await mini.klodka(stan.kod, stan.zdrapki) || w.otwarta) return;
    if (przed('stodola')) akt('stodola'); w.otwarta = true; postep(); const k = rek('klodka'); if (k) k.visible = false; graj('drzwi-skrzyp', { poz: V(m('stodola').x, 1.2, m('stodola').z + 4) }); ctx.swiat?.otworz?.('drzwi'); D()?.uspij?.(); tuJestBezpiecznie(); cel(); za(3, () => mow('Głos z szopy', 'Jeszcze jeden karmnik i wracam do domu. Jeszcze jeden karmnik i wracam do domu.', 6, 'glos-szopa', V(m('stodola').x, 1.2, m('stodola').z - 3))); } });
  const wSzopie = () => w.otwarta && !w.scenaSzopy;
  I({ obj: () => rek('zdjecie'), poz: () => null, r: 2, tekst: 'Obejrzyj zdjęcie', warunek: wSzopie, akcja: () => ui.notatka({ styl: 'zdjecie', obraz: zdjecie1921(false), tresc: 'Na odwrocie: „Wszyscy przyszli. Środkowy rząd się ucieszył.”' }).then(() => { w.zdjecie = true; ja('Środkowy rząd. Koszula w kratę. To jest Adamcy.', 5); }) });
  I({ obj: () => rek('pila'), poz: () => ({ x: m('stodola').x, z: m('stodola').z - 1 }), r: 2.1, tekst: 'Weź piłę', warunek: () => wSzopie() && !stan.pila, akcja() {
    const s = m('stodola'), de = rek('deska'), dp = de ? de.getWorldPosition(V(0, 0, 0)) : V(s.x, 1.4, s.z - 4), pz = { x: dp.x, z: Math.min(dp.z - .55, s.z - 4.4) }; stan.pila = true; w.scenaSzopy = true; postep(); tuJestBezpiecznie(); const p = rek('pila'); if (p) p.visible = false; D()?.uspij?.(); ctx.strachy?.spokoj?.(80); cel();
    za(1.2, () => { ctx.swiat?.zamknij?.('drzwi'); graj('drzwi-trzask', { poz: V(s.x, 1.2, s.z + 4) }); g().wstrzasnij?.(.25, .4); }); za(3.5, () => ja('Zamknięte. Ktoś jest na zewnątrz.', 3));
    for (let i = 0; i < 12; i++) za(5 + i * .8, () => { const a = Math.PI / 2 - i / 12 * Math.PI * 1.5; graj('dziad-krok', { poz: V(s.x + Math.cos(a) * 6.5, .3, s.z + Math.sin(a) * 5.5), glos: .9 }); }); za(9, () => graj('pukanie', { poz: V(s.x + 5, 1.4, s.z) }));
    za(15.5, () => ja('Poszedł.', 3)); // fałszywa ulga
    za(20, () => { w.deska = 0; graj('deska', { poz: dp }); D()?.postaw?.(pz.x, pz.z, Math.atan2(g().poz.x - pz.x, g().poz.z - pz.z), 'zaglada'); }); // twarz jest w dziurze, zanim gracz się obejrzy
    za(20.6, () => { w.twarz = ctx.czas + 6; w.twarzPoz = V(pz.x, 1.7, pz.z); }); } });
  function twarz() { // czeka, aż gracz spojrzy na dziurę (albo 6 s)
    if (!w.twarz || (!g().widzi?.(w.twarzPoz, 32) && ctx.czas < w.twarz)) return; const p = w.twarzPoz; w.twarz = 0; ctx.strachy?.huk?.(p); mow('', '„Tu Dziadek!”', 2.5, 'glos-dziadek', p);
    za(2.2, () => { g().latarka?.mrugaj?.(.5); za(.2, () => D()?.znik?.()); }); za(5, () => { ctx.swiat?.otworz?.('drzwi'); graj('drzwi-skrzyp', { poz: V(m('stodola').x, 1.2, m('stodola').z + 4) }); w.scenaSzopy = false; ja('Drzwi. Same się otworzyły.', 3); }); za(8, () => akt('krag')); }

  const przyKole = () => stan.akt === 'krag'; I({ poz: () => w.krzeslo || m('krag'), r: 2.4, tekst: () => `Piłuj łodygę (${(stan.lodygi || 0) + 1} / 3)`, warunek: przyKole, ...mini.pilowanie(6), akcja() {
    const n = stan.lodygi = (stan.lodygi || 0) + 1, l = A()?.lodygi?.[3 - n]; if (l) l.visible = false; graj('trzask-galaz', { poz: V(w.krzeslo.x, 1, w.krzeslo.z) }); postep(); tuJestBezpiecznie(); cel(); if (n === 1) ja('Oczy ma otwarte. Oddycha. Patrzy w kamerę.', 4); if (n === 2) { ja('Jeszcze jedna. Trzymaj się, Adamcy.', 3); ctx.telefon?.czat?.(ON, 'Nie piłuj. Dopiero się przyjął.'); D()?.wizyta?.(); } if (n >= 3) za(.8, () => akt('ucieczka')); } });

  // smaczki
  I({ obj: () => rek('drogowskaz'), poz: () => ({ x: m('auto').x - 5, z: m('auto').z }), r: 3, tekst: 'Przeczytaj drogowskaz', warunek: () => !stan.smaczki.includes('drogowskaz') && stan.akt !== 'ucieczka', akcja: () => smaczek('drogowskaz', '„KANADA 6842 km. MAZURY 213 km. DOM ?”. Odległości zna, z domem gorzej.') });
  I({ obj: () => rek('strug'), poz: () => null, r: 2, tekst: 'Obejrzyj strug', warunek: () => w.otwarta && !stan.smaczki.includes('strug'), akcja: () => smaczek('strug', 'Strug z podpisem: „Adamcy. Nie pożyczać, bo nie wraca.”') });
  I({ obj: () => rek('torba'), poz: () => null, r: 2.2, tekst: 'Zajrzyj do torby', warunek: () => !stan.smaczki.includes('torba'), akcja: () => smaczek('torba', 'Trzy stówki. A jednak się znalazła.') });
  I({ obj: () => rek('kij'), poz: () => null, r: 2.2, tekst: 'Obejrzyj kij hokejowy', warunek: () => !stan.smaczki.includes('kij'), akcja: () => smaczek('kij', 'Kij hokejowy w polu kukurydzy. Lodu brak, zapał był.') });
  let zCzapka = null; I({ obj: () => zCzapka?.obiekt, r: 2.2, tekst: 'Obejrzyj czapkę', warunek: () => zCzapka && !stan.smaczki.includes('czapka'), akcja: () => smaczek('czapka', 'Strach ma czapkę z liściem klonu. Leży na nim lepiej niż na Adamcym.') });
  function postawCzapke() { // na skraju ścieżki między przyczepą a studnią
    if (zCzapka || !ctx.postacie?.strach || !ctx.swiat?.MIEJSCA) return; const p = przySciezce(-50, -5, 0, 14) || { x: -50, z: -5, ry: Math.PI / 2 }; zCzapka = ctx.postacie.strach(p.x, p.z, p.ry, { czapka: true }); }
  /** Miejsce tuż obok ścieżki, twarzą do niej. */
  function przySciezce(x, z, min, max) { for (let i = 0; i < 12; i++) { const p = ctx.swiat?.losowyPunkt?.(x, z, min, max); if (!p) return null; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const d of [1, 1.5, 2]) { const q = { x: p.x + a * d, z: p.z + b * d }; if (!ctx.swiat.naSciezce?.(q.x, q.z)) { const k = { x: q.x, z: q.z }; ctx.swiat.kolizja?.(k, .3); if (Math.hypot(k.x - q.x, k.z - q.z) > .05) break; return { ...q, ry: Math.atan2(-a, -b) }; } } } return null; }

  // ——— złapanie: ciemność, powrót w bezpieczne miejsce, nowy strach przy ścieżce, jeden napis
  const PO = ['Leżę na ścieżce. Pamiętam tylko zapach słomy.', 'Znowu tu. Tego stracha przy ścieżce wcześniej nie było.', 'Ziemia pod paznokciami. Moja?', 'Przybywa ich. Jeden za każdy raz.', 'Ktoś mnie tu odłożył. Delikatnie.', 'Tamten strach ma moją bluzę.'], przybyli = [];
  zd.on('zlapany', () => {
    if (w.odradza || stan.akt === 'koniec' || w.scenaSzopy) return; w.odradza = true; stan.zlapania++; ui.scenka = true; g().zablokuj?.(true); graj('dziad-krzyk', { glos: .8 }); za(1, () => ui.ciemnosc?.(1, .25), true);
    za(2.4, () => { const b = stan.bezpieczne; g().teleport?.(b.x, b.z, b.yaw); const p = przySciezce(b.x, b.z, 3, 9); if (p && przybyli.length < 14) { const s = ctx.postacie?.strach?.(p.x, p.z, p.ry); if (s) przybyli.push(s); } if (stan.akt === 'ucieczka') A()?.idz?.(true); }, true);
    za(3.2, () => { zd.emit('odrodzenie'); w.odradza = false; ui.scenka = false; g().zablokuj?.(false); ui.ciemnosc?.(0, 1.6); ja(PO[Math.min(stan.zlapania, PO.length) - 1], 5); if (stan.akt === 'ucieczka') D()?.gon?.(); }, true); });

  // ——— finał w aucie
  let wnetrze = null, kam = null;
  function final() {
    ui.scenka = true; g().zablokuj?.(true); D()?.znik?.(); ctx.strachy?.dolicz?.(); ui.ciemnosc?.(1, .6); graj('drzwi-trzask', { glos: .7 }); let silnik;
    za(1.4, () => { const a = m('auto'), au = rek('auto'), p = au ? au.getWorldPosition(V(0, 0, 0)) : V(a.x, 0, a.z); g().teleport?.(p.x, p.z + 3, 0); g().latarka?.przelacz?.(false); if (au) au.visible = false; ctx.swiat?.swiatlaAuta?.(true);
      wnetrze = new THREE.Group(); wnetrze.position.set(p.x, 0, p.z); const c = new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: .9 }), pl = (sx, sy, sz, x, y, z, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), c); o.position.set(x, y, z); o.rotation.x = rx; wnetrze.add(o); return o; };
      pl(1.4, .24, .34, 0, .83, -.72); pl(1.4, .06, 1.6, 0, 1.47, .15); pl(.06, .62, .07, -.66, 1.2, -.72, .45); pl(.06, .62, .07, .66, 1.2, -.72, .45); for (const x of [-.7, .7]) { pl(.06, .75, 1.7, x, .55, .1); pl(.06, .6, .1, x, 1.2, .42); } pl(1.4, .9, .1, 0, .9, 1); pl(.5, .62, .14, .34, .78, .5, .14); pl(.5, .12, .5, .34, .42, .22); pl(1.4, .1, 1.7, 0, .2, .1); pl(1.4, .8, .06, 0, .45, -.86);
      const kier = new THREE.Mesh(new THREE.TorusGeometry(.18, .014, 10, 40), c); kier.position.set(-.34, .95, -.42); kier.rotation.x = -.45; wnetrze.add(kier); const sw = new THREE.PointLight(0xbfd0e8, 1.5, 3, 1.6); sw.position.set(0, 1.08, -.3); wnetrze.add(sw); ctx.scena.add(wnetrze);
      kam = { x: p.x - .34, y: 1.17, z: p.z + .26, yaw: 0, pitch: -.03 }; w.auto = p; const ad = A(); if (ad && w.krzeslo) { ad.pasazer?.(false); ad.siedzi?.(w.krzeslo.x, w.krzeslo.z, w.krzeslo.ry); ad.tylkoTelefon?.(true); } silnik = ctx.dzwiek?.petla?.('silnik', { glos: .5 }); ui.cel?.(null); });
    za(2.6, () => ui.ciemnosc?.(0, 2)); za(4.5, () => mow('Adamcy', 'Dzięki, stary. Wracamy do domu.', 5, 'glos-auto', V(w.auto.x + .34, 1.2, w.auto.z + .3)));
    za(9.5, () => ctx.telefon?.dzwon?.()); za(12, () => { if (ctx.telefon) { ctx.telefon.tryb = 'krzeslo'; ctx.telefon.wyczysc(); ctx.telefon.widzowie = 1; ctx.telefon.otworz?.(true); } }); za(15, () => ctx.telefon?.czat?.(ON, 'Ładnie siedzi, prawda?')); za(19, () => ctx.telefon?.czat?.(ON, 'A kto siedzi obok Ciebie?')); za(20, () => { silnik?.stop?.(1.5); ctx.dzwiek?.cisza?.(true); });
    za(22.5, () => { ctx.telefon?.otworz?.(false); const ad = A(); if (ad) { ad.obiekt.position.set(w.auto.x + .34, 0, w.auto.z + .24); ad.obiekt.rotation.y = Math.PI; ad.tylkoTelefon?.(false); ad.pasazer?.(true); w.pasazer = true; } });
    za(24, () => { w.obrot = ctx.czas; }); za(29, () => { if (stan.lagodnie) return; graj('szept', { glos: .7 }); }); za(30.5, () => { ui.ciemnosc?.(1, .01); graj('drzwi-trzask', { glos: .5 }); });
    za(33, () => { const c = Math.round(stan.czas); ui.notatka({ styl: 'zdjecie', obraz: zdjecie1921(true), tresc: 'Dożynki, 1921. W środkowym rzędzie: Ty i Adamcy.' }).then(() => { graj('glos-wyliczanka2', { glos: .6 }); w.po = true; zd.emit('koniec-gry'); ui.koniec?.({ czas: c, smaczki: stan.smaczki.length, zlapania: stan.zlapania, tekst: 'Stream nadal trwa. Widzów: 1.' }); }); });
  }
  function kameraAuta() { if (!kam) return; if (w.obrot) { const k = Math.min(1, (ctx.czas - w.obrot) / 5.5), s = k * k * (3 - 2 * k); kam.yaw = -1.5 * s; kam.pitch = -.03 - .02 * s; } const K = ctx.kamera; K.position.set(kam.x, kam.y + Math.sin(ctx.czas * 1.4) * .003, kam.z); K.rotation.set(kam.pitch, kam.yaw, 0); K.updateMatrixWorld();
    if (w.pasazer) { const o = A().obiekt; o.position.set(w.auto.x + .34, -.08, w.auto.z + .24); o.updateMatrixWorld(true); } }

  // ——— start; ?akt=stodola od razu przenosi do aktu, z wszystkim, co było wcześniej
  function skok(a) {
    const i = AKTY.indexOf(a); if (i < 1) return akt('start'); w.zasady = w.nagranie = w.lekcja = i > 1; if (i >= 1) ctx.swiat?.zamknij?.('wejscie'); if (i > 2) stan.zdrapki = [1, 2, 3]; if (i > 3) { w.otwarta = stan.pila = true; ctx.swiat?.otworz?.('drzwi'); } if (i > 4) { WEJSCIE.krag(); }
    const cz = m({ oboz: 'oboz', zdrapki: 'oboz', stodola: 'stodola', krag: 'krag', ucieczka: 'krag', koniec: 'auto' }[a]), p = a === 'zdrapki' || a === 'ucieczka' ? { x: cz.x + 1.5, z: cz.z + 3 } : ctx.swiat?.losowyPunkt?.(cz.x, cz.z, cz.r + 1, cz.r + 5) || { x: cz.x, z: cz.z + cz.r }; g().teleport?.(p.x, p.z, Math.atan2(p.x - cz.x, p.z - cz.z)); tuJestBezpiecznie(); if (i > 1 && i < 6) { const d = D(); if (d) { d.poziom = Math.min(2, i - 1); d.obudz?.(); } } akt(a); }
  zd.on('gotowe', () => { g()?.teleport?.(0, 71, 0); for (let i = 0; i < 8; i++) ctx.swiat?.krok?.(.05); }); // widok za menu
  zd.on('graj', () => { if (w.ruszylo) return; w.ruszylo = true; skok(AKTY.includes(q.get('akt')) ? q.get('akt') : 'start'); });
  zd.on('swierszcze', ({ milkna }) => { if (stan.akt === 'oboz' && w.lekcja) { if (milkna) w.byl = true; else if (w.byl) w.lekcjaDo = Math.min(w.lekcjaDo, ctx.czas + 1.5); } });

  let co = 0, ostKlakson = 0;
  return { w, akt, mini, skok, AKTY, stan, NOTATKI, krok(dt) {
    if (!w.ruszylo || !g()?.poz) return; stan.czas += dt; const akcje = kolejka.filter(k => ctx.czas >= k.t); for (const k of akcje) { const i = kolejka.indexOf(k); if (i < 0) continue; kolejka.splice(i, 1); k.f(); }
    const a = stan.akt; if (a === 'koniec') return kameraAuta(); twarz();
    if (w.deska !== undefined && w.deska < 1) { w.deska = Math.min(1, w.deska + dt / .55); const d = rek('deska'); if (d) { w.deskaY ??= d.position.y; w.deskaZ ??= d.position.z; d.rotation.x = 1.5 * w.deska ** 2; d.position.y = w.deskaY * (1 - w.deska ** 2) + .05; d.position.z = w.deskaZ + .7 * w.deska; } }
    if (a === 'krag' && ctx.telefon) ctx.telefon.tryb = odl(m('krag')) < m('krag').r + 2 ? 'krzeslo' : 'zywy';
    if (a === 'krag' || a === 'ucieczka') { const e = ctx.obraz?.efekt; if (e) e.winieta = Math.max(e.winieta, .15); }
    if (a === 'ucieczka') { if (ctx.czas - ostKlakson > 5) { ostKlakson = ctx.czas; graj('klakson', { poz: V(m('auto').x, 1, m('auto').z) }); } if (ctx.swiat) ctx.swiat.wiatr = 1; if (!w.odradza && odl(m('auto')) < m('auto').r - 1) return akt('koniec'); }
    if ((co -= dt) > 0) return; co = .25; postawCzapke(); cel();
    if (a === 'start') { const p = g().poz, au = m('auto'), d = Math.hypot(p.x - au.x, p.z - au.z), poza = Math.abs(p.x) > 14 || p.z < au.z - 25; if (poza && (!g().widzi?.(V(au.x, 1, au.z - 6), 55) || d > 32)) { akt('oboz'); w.zamkniete = true; } }
    if (w.zamkniete && !w.widzial && g().widzi?.(V(m('auto').x, 1.2, m('auto').z), 35)) { w.widzial = true; ja('Tędy wszedłem. Tu była ścieżka. I światła.', 5); }
    if (a === 'oboz' && w.lekcja && w.lekcjaDo && ctx.czas > w.lekcjaDo) { w.lekcjaDo = 0; akt('zdrapki'); }
    // punkt zapisu przy każdym miejscu, gdy Dziad jest daleko
    const dz = D(), spok = !dz || ['pal', 'ukryty'].includes(dz.stan) || dz.dystans > 16; if (spok && !w.odradza && a !== 'start' && !(a === 'stodola' && w.scenaSzopy)) for (const k in TAB) if (odl(m(k)) < m(k).r && w.zapis !== k && !(k === 'auto')) { w.zapis = k; tuJestBezpiecznie(); }
    // trzy minuty bez postępu: podpowiedź na czacie i w napisie
    if (ctx.czas - w.ostPostep > 180 && !ui.modal) { w.ostPostep = ctx.czas - 90; stan.zgubiony = true; const k = ctx.telefon?.kierunek?.(); if (!ctx.telefon?.otwarty) ctx.telefon?.dzwon?.(); ja(k ? `Czat pisze: ${{ prosto: 'idź prosto', 'zawróć': 'zawróć' }[k] || 'skręć ' + k}.` : 'Może czat coś podpowie.', 5); w.cel = ''; }
  } };
}
