// Obraz: scena do HDR z MSAA 4 → poświata → ACES, taśma, ziarno, winieta, dithering. Do tego stream w telefonie. Umowa: ../SPOILERY.md
const POZIOMY = 5, MS_TEL = 1000 / 30;
const SZUM = `float los(vec2 p){ vec3 a=fract(vec3(p.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }`;
const KOLOR = `vec3 aces(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
  vec3 srgb(vec3 c){ return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }`;
const W_DOL = `uniform sampler2D t; uniform vec2 px; uniform float prog;
  vec3 b(vec2 o){ vec3 c=clamp(textureLod(t,u+o*px,0.).rgb,0.,40.); if(prog>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(prog,prog*4.,l)/(1.+l*.06); } return c; }
  void main(){ gl_FragColor=vec4(b(vec2(0.))*.25+(b(vec2(-1.,-1.))+b(vec2(1.,-1.))+b(vec2(-1.,1.))+b(vec2(1.,1.)))*.125+(b(vec2(-2.,0.))+b(vec2(2.,0.))+b(vec2(0.,-2.))+b(vec2(0.,2.)))*.0625,1.); }`;
const W_GORA = `uniform sampler2D t; uniform vec2 px; void main(){ vec3 s=vec3(0.); for(int x=-1;x<2;x++) for(int y=-1;y<2;y++) s+=textureLod(t,u+vec2(x,y)*px,0.).rgb*float((2-abs(x))*(2-abs(y))); gl_FragColor=vec4(s/16.*.8,1.); }`;
const W_KONIEC = `uniform sampler2D t,bl; uniform vec2 rozm; uniform float czas,eksp,win,zia,zak,des,abe; ${SZUM} ${KOLOR}
  vec3 S(vec2 v){ return clamp(textureLod(t,v,0.).rgb,0.,60.); }
  void main(){ vec2 v=u,d=u-.5; float kl=floor(czas*24.),wiersz=floor(u.y*270.),pas=0.;
    if(zak>.001){ // taśma: drżenie wierszy, wędrujący pas, wyrwane kawałki
      float p=fract(u.y+czas*.21),n=los(vec2(wiersz,kl)); pas=smoothstep(.0,.06,p)*smoothstep(.2,.08,p);
      v.x+=(n-.5)*.006*zak+pas*zak*zak*(.05*sin(u.y*42.+czas*31.)+(n-.5)*.09); float bk=los(vec2(floor(u.y*13.),floor(czas*9.))); v.x+=step(1.-zak*.22,bk)*(bk-.9)*1.1*zak; v.y+=zak*zak*.012*sin(czas*5.7)*step(.7,los(vec2(kl,3.))); v=clamp(v,0.,1.); }
    vec2 o=d*dot(d,d)*(.006+.07*abe)+vec2(.009*zak,0.); vec3 c=vec3(S(v+o).r,S(v).g,S(v-o).b)+textureLod(bl,v,0.).rgb*.055;
    c=aces(c*eksp); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(c,vec3(l)*vec3(.96,1.,1.03),des); float r=length(d*vec2(1.05,.95))*1.414; c*=1.-smoothstep(mix(.55,.12,win),mix(1.35,.95,win),r)*mix(.5,1.,win);
    c=srgb(max(c,0.)); l=dot(c,vec3(.299,.587,.114)); float g=los(floor(gl_FragCoord.xy/max(1.,rozm.y/1080.))+kl*vec2(37.,17.))-.5; c+=g*(.022+.2*zia)*(1.-.6*l);
    if(zak>.001){ c*=1.-zak*.16*step(.5,fract(u.y*270.)); float s=los(vec2(floor(u.x*420.),wiersz)+kl); c+=zak*(s-.5)*.12+pas*zak*step(1.-.3*zak,los(vec2(floor(u.x*70.+los(vec2(wiersz,kl))*70.),wiersz)+kl))*.5; }
    c+=(los(gl_FragCoord.xy+fract(czas)*91.)-los(gl_FragCoord.yx+fract(czas)*57.+11.))/255.; gl_FragColor=vec4(c,1.); }`;   // szum trójkątny ±1 stopień: bez pasów w ciemności
// stream: jaśniejszy (kamera „wyciąga” z nocy), wyprany, z klockami kompresji i pasami
const W_TEL = `uniform sampler2D t; uniform float czas,eksp,zak,sprzet; ${SZUM} ${KOLOR}
  void main(){ float kl=floor(czas*15.); vec2 v=u; float w=floor(u.y*128.); v.x+=(los(vec2(w,kl))-.5)*(.002+.08*zak*step(.8-.5*zak,los(vec2(floor(u.y*9.),kl)))); vec2 kv=floor(v*vec2(36.,64.)); if(los(kv+floor(czas*3.))<.03+.3*zak) v=(kv+.5)/vec2(36.,64.); v=clamp(v,0.,1.);
    vec3 c=clamp(textureLod(t,v,0.).rgb,0.,40.); c=aces(c*eksp*2.6+.0015); float l=dot(c,vec3(.2126,.7152,.0722)); c=srgb(max(mix(c,vec3(l)*vec3(.82,1.,.9),.6),0.)); c+=(los(gl_FragCoord.xy+kl*13.)-.5)*.1; c*=.95+.05*sin(u.y*800.)-.35*dot(u-.5,u-.5); c=clamp(c,0.,1.); if(sprzet>.5) c=pow(c,vec3(2.2)); gl_FragColor=vec4(c,1.); }`;

export default async function (ctx) {
  const { THREE, renderer, scena, kamera } = ctx, V2 = THREE.Vector2, cel = (w, h, o) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, ...o });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const siatka = new THREE.Mesh(geo), kam = new THREE.Camera(), plan = new THREE.Scene(); siatka.frustumCulled = false; plan.add(siatka); plan.matrixWorldAutoUpdate = false;
  const mat = (fragmentShader, un, o) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 u; ' + fragmentShader, uniforms: Object.fromEntries(Object.entries(un).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, toneMapped: false, ...o });
  const dol = mat(W_DOL, { t: null, px: new V2(), prog: 0 }), gora = mat(W_GORA, { t: null, px: new V2() }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
  const koniec = mat(W_KONIEC, { t: null, bl: null, rozm: new V2(), czas: 0, eksp: 1, win: 0, zia: 0, zak: 0, des: 0, abe: 0 }), tel = mat(W_TEL, { t: null, czas: 0, eksp: 1, zak: 0, sprzet: 0 });
  const scenaT = cel(4, 4, { samples: 4, depthBuffer: true }), telT = cel(288, 512, { samples: 4, depthBuffer: true }), mipy = Array.from({ length: POZIOMY }, () => cel(4, 4));
  const pelny = (m, dokad) => { siatka.material = m; renderer.setRenderTarget(dokad); renderer.render(plan, kam); };
  const efekt = { winieta: 0, ziarno: 0, zaklocenia: 0, desaturacja: 0, aberracja: 0 }, O = { efekt, ekspozycja: 1, rysuj, rozmiar };
  let t = 0, telOst = -1e9;

  function rozmiar() { const r = renderer.getDrawingBufferSize(new V2()); koniec.uniforms.rozm.value.copy(r); scenaT.setSize(r.x, r.y); mipy.forEach((m, i) => m.setSize(Math.max(1, r.x >> i + 1), Math.max(1, r.y >> i + 1))); }

  function telefon() {
    const T = ctx.telefon, teraz = performance.now(); if (!T?.otwarty || !T.kamera || !T.tekstura || teraz - telOst < MS_TEL - 2) return; telOst = teraz;
    const { width: w, height: h } = T.tekstura; if (telT.width !== w || telT.height !== h) telT.setSize(w, h); if (Math.abs(T.kamera.aspect - w / h) > .001) { T.kamera.aspect = w / h; T.kamera.updateProjectionMatrix(); }
    T.kamera.layers.enable(2); const M = renderer.shadowMap, auto = M.autoUpdate; M.autoUpdate = false; renderer.setRenderTarget(telT); renderer.clear(); renderer.render(scena, T.kamera); M.autoUpdate = auto;   // cienie z poprzedniej klatki
    const un = tel.uniforms; un.t.value = telT.texture; un.czas.value = t; un.eksp.value = O.ekspozycja; un.zak.value = Math.min(1, efekt.zaklocenia); un.sprzet.value = +(T.tekstura.texture.colorSpace === THREE.SRGBColorSpace); pelny(tel, T.tekstura); T.tekstura.zakodowana = true; }   // tekstura dostaje gotowe kolory sRGB

  function rysuj(dt = 0) {
    t = (t + dt) % 3600; telefon();
    renderer.setRenderTarget(scenaT); renderer.clear(); renderer.render(scena, kamera);
    let z = scenaT; mipy.forEach((m, i) => { const un = dol.uniforms; un.t.value = z.texture; un.px.value.set(1 / z.width, 1 / z.height); un.prog.value = i ? 0 : .7; pelny(dol, m); z = m; });
    const auto = renderer.autoClear; renderer.autoClear = false; for (let i = POZIOMY - 1; i; i--) { gora.uniforms.t.value = mipy[i].texture; gora.uniforms.px.value.set(1 / mipy[i].width, 1 / mipy[i].height); pelny(gora, mipy[i - 1]); } renderer.autoClear = auto;
    const un = koniec.uniforms, e = efekt, j = x => Math.max(0, Math.min(1, x || 0)); un.t.value = scenaT.texture; un.bl.value = mipy[0].texture; un.czas.value = t; un.eksp.value = O.ekspozycja; un.win.value = j(e.winieta); un.zia.value = j(e.ziarno); un.zak.value = j(e.zaklocenia); un.des.value = j(e.desaturacja); un.abe.value = j(e.aberracja); pelny(koniec, null);
    const g = Math.exp(-dt / .4); for (const k in e) e[k] = j(e[k]) * g < .002 ? 0 : j(e[k]) * g; }   // samo gaśnie: po 1 s zostaje 8%
  rozmiar(); return O;
}
