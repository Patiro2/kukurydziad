// Adamcy: kolega w koszuli w kratę i czapce. Umowa: ../SPOILERY.md
import * as THREE from './three.module.min.js';
import { bryla, szkielet, material, matKrata, KOL, MAT } from './strach_model.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), { sin, cos, PI, abs, max, min, hypot, atan2 } = Math;
const SIEDZI = { tx: -.03, gx: .22, lx: -.35, px: -.35, lz: .16, pz: .16, le: -1, pe: -1, nl: -1.5, np: -1.5, kl: 1.45, kp: 1.45 }, STOI = { le: -.2, pe: -.2, lz: .1, pz: .1 }, BIEG = { tx: .18, gx: -.12, le: -1.4, pe: -1.4, lz: .14, pz: .14, nl: -.15, np: -.15, kl: .35, kp: .35 }, IDZIE = { ...STOI, tx: .05, le: -.35, pe: -.35, nl: -.08, np: -.08, kl: .16, kp: .16 };

function model() {
  const s = szkielet({ uda: .45, golen: .45, tulow: .54, ramie: .29, przed: .26, bark: .172, biodro: .092 }), kr = matKrata(), sk = material({ map: null, roughness: .7, bumpScale: .3 }), SK = '#c08a68', JN = '#3d5078'; s.m = sk;
  s.kr = kr; const lisc = (g, b) => { const m = b.siatka(MAT); m.visible = false; g.add(m); s.liscie.push(m); }; s.liscie = [];
  let b = bryla(1); // koszula
  b.pow((u, v, q) => { const a = u * 2 * PI, R = .132 + .024 * sin(v * 2.2) + .006 * sin(a * 6 + v * 7) - max(0, v - .8) * .42; q.set(sin(a) * R * 1.12, -.045 + v * .585, cos(a) * R * .74); }, 26, 12, '#fff', 5, 4, .1);
  for (const z of [1, -1]) b.kula(V(z * .163, .458, 0), .056, .045, .054, '#eee'); b.pow((u, v, q) => { const a = .3 + u * (2 * PI - .6), R = .068 + v * .02; q.set(sin(a) * R, .5 + v * .055 * (1 - .5 * cos(a)), cos(a) * R + .005); }, 16, 2, '#ddd', 2, .5, .1); s.tulow.add(b.siatka(kr));
  b = bryla(2); b.rura([V(0, .48, 0), V(0, .62, .01)], .052, .048, SK, 10, 2); s.tulow.add(b.siatka(sk));
  b = bryla(3); b.kula(V(0, 0, 0), .148, .125, .115, JN, 14, 8); s.biodra.add(b.siatka());
  b = bryla(4); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28 + b.r(); b.lisc(V(sin(a) * .06, .52, cos(a) * .06), V(sin(a) * .8, .7, cos(a) * .8), .12 + b.r() * .13, .03, .09, i % 2 ? KOL.lisc : '#6f7a35', 5); } lisc(s.tulow, b);
  for (const [n, z] of [['L', 1], ['P', -1]]) {
    b = bryla(5); b.rura([V(0, .02, 0), V(0, -.15, 0), V(0, -.3, 0)], (t, a) => (.058 - .008 * t) * min(1, .55 + t * 3) + .005 * sin(a * 4 + t * 9), 0, '#fff', 10, 5, 2); s['ramie' + n].add(b.siatka(kr));
    b = bryla(6); b.rura([V(0, .02, 0), V(0, -.12, 0), V(0, -.24, 0)], (t, a) => .05 - .008 * t + .004 * sin(a * 4 + t * 9) + (t > .8 ? .004 : 0), 0, '#fff', 10, 5, 2); s['przed' + n].add(b.siatka(kr));
    b = bryla(7); b.kula(V(0, -.045, .003), .022, .055, .04, SK, 10, 6); for (let i = 0; i < 4; i++) b.rura([V(0, -.08, -.024 + i * .017), V(-.006 * z, -.12, -.024 + i * .018), V(-.022 * z, -.15, -.022 + i * .017)], .0095, .007, SK, 6, 4); b.rura([V(0, -.03, .03), V(-.008 * z, -.07, .052), V(-.014 * z, -.095, .056)], .011, .008, SK, 6, 4); s['dlon' + n].add(b.siatka(sk));
    b = bryla(8); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; b.lisc(V(sin(a) * .03, .03, cos(a) * .03), V(sin(a) * .5, -1, cos(a) * .5), .09 + b.r() * .1, .022, .01, i % 2 ? KOL.lisc : '#6f7a35', 4); } lisc(s['dlon' + n], b);
    b = bryla(9); b.rura([V(0, .02, 0), V(0, -.22, .008), V(0, -.46, 0)], (t, a) => .088 - .025 * t + .004 * sin(a * 5 + t * 8), 0, JN, 11, 6, 2); s['udo' + n].add(b.siatka());
    b = bryla(10); b.rura([V(0, .02, 0), V(0, -.2, -.012), V(0, -.4, 0)], (t, a) => .064 - .008 * t + .004 * sin(a * 5 + t * 12), 0, JN, 11, 6, 2); b.pow((u, v, q) => { const a = u * 2 * PI, h = sin(PI * min(1, v + .001)) ** .5; q.set(sin(a) * .047 * h, -.45 + v * .1, cos(a) * .115 * h * (1.05 - v * .35) + .05 * (1 - v * .6)); }, 14, 6, '#d8d4cc'); s['golen' + n].add(b.siatka());
  }
  b = bryla(11); const zar = new THREE.Color('#6b4634');
  b.leb({ rx: .082, ry: .118, rz: .098, cy: .12, broda: .22, ex: .032, ey: .014, es: .016, esy: .012, eg: .012, eciem: .25, ciemny: '#5d3426', brwi: .006, policzki: .003, nos: .022, nsz: .011, ny0: -.026, uw: .026, uh: .005, uy: -.056, ug: .004, uciem: .7, usmiech: -.5, kol: SK, szum: .05, plama: (u, v, c) => { if (v < .4 && abs(u - .5) < .3) c.lerp(zar, .3); } }, 52, 48);
  for (const z of [1, -1]) { b.kula(V(z * .083, .125, -.005), .012, .028, .018, SK, 8, 6); b.rura([V(z * .016, .157, .098), V(z * .034, .162, .094), V(z * .05, .155, .08)], .0042, .002, '#2c1c12', 5, 5); } s.glowa.add(b.siatka(sk));
  b = bryla(12); b.pow((u, v, q) => { const a = u * 2 * PI, h = cos(v * PI / 2) ** .8; q.set(sin(a) * .092 * h, .168 + sin(v * PI / 2) * .085, cos(a) * .108 * h - .002); }, 22, 7, '#343b4a', 2, 1, .08); // czapka, daszek, włosy
  b.pow((u, v, q) => { const a = (u - .5) * 2.2, w = sin(PI * (.5 + (u - .5) * .96)); q.set(sin(a) * .092, .172 - v * .012 - a * a * .012 * v, cos(a) * .106 + v * .075 * w); }, 14, 4, '#262b36', 1, 1, .08); b.pow((u, v, q) => { const a = PI + (u - .5) * 3.7; q.set(sin(a) * .09, .07 + v * .12, cos(a) * .104 - .002); }, 18, 4, '#2c1c12', 3, 1, .3); s.glowa.add(b.siatka());
  const bi = new THREE.MeshStandardMaterial({ color: '#d9d4cb', roughness: .25 }), zr = new THREE.MeshStandardMaterial({ color: '#1d1410', roughness: .1 }), kula = new THREE.SphereGeometry(1, 14, 10), po = new THREE.MeshStandardMaterial({ color: '#a87354', roughness: .8 }); s.powieki = []; s.oczy = [];
  for (const z of [1, -1]) { const o = new THREE.Group(); o.position.set(z * .032, .134, .071); const e = new THREE.Mesh(kula, bi); e.scale.setScalar(.0125); const i = new THREE.Mesh(kula, zr); i.scale.set(.0058, .0058, .003); i.position.z = .0112; const g = new THREE.Group(); g.add(e, i); const p = new THREE.Mesh(new THREE.SphereGeometry(.0136, 14, 8, 0, PI * 2, 0, PI / 2), po); o.add(g, p); s.glowa.add(o); s.powieki.push(p); s.oczy.push(g); }
  return s;
}
export default function (ctx) {
  const s = model(), o = s.obiekt, slad = []; let tryb = 'ukryty', idzie = false, pas = false, v = 0, faza = 0, wstaje = 0, mrug = 2;
  // trzy grube łodygi oplatające siedzącego; fabuła gasi `visible` po przepiłowaniu
  const lodygi = [0, 1, 2].map(i => { const b = bryla(70 + i), r = b.r, y0 = [.62, .84, 1.02][i], zw = [1, -1, 1][i], f0 = i * 2.1, pkt = [V(zw * .55, 0, .5 - i * .2), V(zw * .42, y0 * .55, .42)];
    for (let k = 0; k <= 9; k++) { const a = zw * (1.1 - k * .72), R = .3 - i * .03; pkt.push(V(sin(a) * R, y0 + (k / 9 - .5) * .14, cos(a) * R + (cos(a) > 0 ? .04 : -.02))); } pkt.push(V(-zw * .35, y0 + .3, -.35));
    b.rura(pkt, t => .021 * (1 - t * .45) + .005 * abs(cos(t * 40)) ** 12, 0, i % 2 ? '#75783a' : KOL.lodyga, 8, 70, 8); for (let k = 0; k < 14; k++) { const p = pkt[2 + (k % 9)]; b.lisc(p.clone(), V(p.x + (r() - .5) * .3, .2 + r() * .3, p.z), .2 + r() * .24, .045, .16, k % 2 ? KOL.lisc : '#7d8040', 6); } const m = b.siatka(); m.visible = false; o.add(m); return m; });
  const A = {
    obiekt: o, glowa: s.glowa, lodygi, szkielet: s,
    siedzi(x, z, ry = 0) { tryb = 'siedzi'; idzie = false; v = 0; o.position.set(x, 0, z); o.rotation.y = ry; o.visible = true; s.siad = .55; lodygi.forEach(l => l.visible = !pas); s.poza(SIEDZI); s.ustaw(9); },
    wstan() { if (tryb !== 'siedzi') return; tryb = 'wstaje'; wstaje = 0; lodygi.forEach(l => l.visible = false); },
    idz(b = true) { if (tryb === 'siedzi') A.wstan(); idzie = b; slad.length = 0; o.visible = true; if (tryb === 'ukryty') { tryb = 'stoi'; s.siad = null; } },
    tylkoTelefon(b) { s.warstwa(b ? 2 : 0); }, znik() { o.visible = false; tryb = 'ukryty'; },
    /** Finał: siedzi obok w aucie (pozycję fotela ustawia fabuła na `obiekt`), spod kołnierza i mankietów liście, nie mruga. */
    pasazer(b = true) { pas = b; s.liscie.forEach(l => l.visible = b); if (b) { A.siedzi(o.position.x, o.position.z, o.rotation.y); s.c.gy = 1.25; s.c.gz = .12; } }, krok, // głowa powoli obraca się do kierowcy
  };
  function krok(dt) {
    if (!o.visible) return; const t = ctx.czas, g = ctx.gracz;
    if (tryb === 'wstaje') { wstaje += dt; const w = min(1, wstaje / 1.6), k = w * w * (3 - 2 * w); s.siad = .55 + .35 * k; s.poza(STOI); s.c.tx = .5 * sin(PI * k); if (w >= 1) { tryb = 'stoi'; s.siad = null; } v = 0; }
    else if (tryb === 'stoi') {
      v = 0; if (idzie && g?.poz) { // idzie po śladach gracza, więc nigdy nie wejdzie w ścianę
        const p = g.poz, k = slad[slad.length - 1]; if (!k || hypot(p.x - k.x, p.z - k.z) > .4) slad.push({ x: p.x, z: p.z }); const d = hypot(p.x - o.position.x, p.z - o.position.z);
        if (d > 22) { const q = slad[max(0, slad.length - 9)]; o.position.set(q.x, 0, q.z); slad.length = 0; }
        while (slad.length && hypot(slad[0].x - o.position.x, slad[0].z - o.position.z) < .35) slad.shift();
        if (d > 2.4 && slad.length) { v = min(6.5, max(1.2, (d - 2.2) * 2.6)); const q = slad[0], l = hypot(q.x - o.position.x, q.z - o.position.z) || 1, kr = min(l, v * dt); o.position.x += (q.x - o.position.x) / l * kr; o.position.z += (q.z - o.position.z) / l * kr; obroc(dt, q.x, q.z, 8); if (ctx.swiat?.wLanie?.(o.position.x, o.position.z) > .2) ctx.swiat.ugnij?.(o.position.x, o.position.z, .8, 1); } else obroc(dt, p.x, p.z, 4);
      }
      s.poza(v > 3 ? BIEG : v > .1 ? IDZIE : STOI);
    }
    s.ustaw(dt, pas ? .7 : tryb === 'siedzi' ? 2 : 8); const a = { ...s.a }, B = min(1, v / 1.2) * (v > 3 ? .75 : .42); faza += v * dt * 2 * PI / (3.6 * (v > 3 ? .75 : .42)); const S = sin(faza), C = cos(faza);
    a.nl -= B * S; a.np += B * S; a.kl += B * 1.5 * max(0, C); a.kp += B * 1.5 * max(0, -C); a.lx += B * .9 * S; a.px -= B * .9 * S; a.ty += B * .15 * S; a.tx += .012 * sin(t * (v > 3 ? 6 : 1.7)); if (!pas) a.gz += .02 * sin(t * .6);
    s.nanies(a); if (s.siad != null) s.biodra.position.y = s.siad;
    mrug -= dt; const z = pas ? 0 : mrug < .14 ? 1 : 0; if (mrug < 0) mrug = 1.8 + Math.random() * 3.5; for (const p of s.powieki) p.rotation.x = z ? .75 : pas ? -.75 : -.3;
  }
  function obroc(dt, x, z, k) { const r = atan2(x - o.position.x, z - o.position.z) - o.rotation.y; o.rotation.y += atan2(sin(r), cos(r)) * (1 - Math.exp(-dt * k)); }
  o.visible = false; ctx.scena.add(o); return A;
}
