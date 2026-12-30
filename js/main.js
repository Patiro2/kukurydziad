// Pętla gry i kolejność modułów. Umowa: ../SPOILERY.md
import * as THREE from './three.module.min.js';
const q = new URLSearchParams(location.search), TEST = q.has('test'), sl = {};
const zd = { on: (n, f) => { (sl[n] ??= []).push(f); }, emit: (n, d = {}) => (sl[n] || []).forEach(f => { try { f(d); } catch (e) { console.error(n, e); } }) };
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#obraz'), antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.info.autoReset = false;
const scena = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(72, 1, .05, 400); kamera.rotation.order = 'YXZ'; scena.add(kamera);
const ctx = { THREE, renderer, scena, kamera, zd, test: TEST, q, czas: 0, klatka: 0, pauza: true, gotowe: false, stan: {}, ui: null, info: { trojkaty: 0, wywolania: 0 } };
window.THREE = THREE; window.GRA = ctx;
// kolejność = kolejność wczytywania i kroków; `obraz` rysuje na końcu
const MODULY = ['dzwiek', 'swiat', 'gracz', 'postacie', 'ui', 'telefon', 'strachy', 'fabula', 'obraz'];
for (const n of MODULY) {
  try { ctx[n] = await (await import(`./${n}.js`)).default(ctx) || {}; }
  catch (e) { console.error(`moduł ${n}:`, e.stack || e); ctx[n] = {}; }
  zd.emit('wczytywanie', { ile: (MODULY.indexOf(n) + 1) / MODULY.length });
}
function rozmiar() { const w = innerWidth, h = innerHeight; kamera.aspect = w / h; kamera.updateProjectionMatrix(); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setSize(w, h, false); ctx.obraz.rozmiar?.(w, h); }
addEventListener('resize', rozmiar); rozmiar();
function krok(dt) { ctx.czas += dt; for (const n of MODULY) if (n !== 'obraz') { try { ctx[n].krok?.(dt); } catch (e) { if (!ctx[n].blad) console.error(`krok ${n}:`, e.stack || e); ctx[n].blad = 1; } } }
function rysuj(dt) { renderer.info.reset(); if (ctx.obraz.rysuj) ctx.obraz.rysuj(dt); else renderer.render(scena, kamera); ctx.info.trojkaty = renderer.info.render.triangles; ctx.info.wywolania = renderer.info.render.calls; ctx.klatka++; }
/** Do testów: przesuwa grę o tyle sekund stałym krokiem, bez czekania. */
ctx.przewin = s => { for (let i = 0; i < s * 60; i++) krok(1 / 60); rysuj(1 / 60); };
let t0 = performance.now();
renderer.setAnimationLoop(t => { const dt = Math.min(.05, Math.max(0, (t - t0) / 1000)); t0 = t; if (!ctx.pauza && !ctx.recznie) krok(dt); rysuj(ctx.pauza ? 0 : dt); });
ctx.gotowe = true; zd.emit('gotowe');
