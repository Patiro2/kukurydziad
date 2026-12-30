// Czytnik GLB (bez dodatków three.js): węzły, siatki, PBR, dwa zestawy UV, kolory, skórowanie, klipy, instancje.
import * as THREE from './three.module.min.js';
// powierzchnia z mapą światła bierze światło rozproszone z niej, a z mapy odbić tylko odbicia (inaczej liczyłoby się dwa razy)
THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps.replace('#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )', '#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV ) && ! defined( USE_LIGHTMAP )');
const TYP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, ILE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const NAZWY = { POSITION: 'position', NORMAL: 'normal', TANGENT: 'tangent', TEXCOORD_0: 'uv', TEXCOORD_1: 'uv1', COLOR_0: 'color', JOINTS_0: 'skinIndex', WEIGHTS_0: 'skinWeight' };
/** Karta ma własną kopię obrazu, więc po wysłaniu do wszystkich swoich tekstur bitmapa jest zwalniana (ok. 2 GB RAM w całej grze). Drugi raz się nie wyśle: takiej tekstury nie klonować, nie ustawiać jej needsUpdate i nie używać po dispose(). */
const ile = new WeakMap(), zwalniaj = x => { const b = x.image; ile.set(b, (ile.get(b) || 0) + 1); x.onUpdate = () => { x.onUpdate = null; ile.set(b, ile.get(b) - 1); if (!ile.get(b)) b.close(); }; x.needsUpdate = true; return x; };
/** Sama przezroczystość obrazu: kule przelatują przez wycięcia (kule.js). Trzeba ją odczytać, zanim bitmapa zostanie zwolniona. */
const alfa = b => { const w = Math.min(1024, b.width), h = Math.min(1024, b.height), x = new OffscreenCanvas(w, h).getContext('2d'); x.drawImage(b, 0, 0, w, h); const p = x.getImageData(0, 0, w, h).data, d = new Uint8Array(w * h); for (let i = 0; i < d.length; i++) d[i] = p[i * 4 + 3]; return { d, w, h }; };
let kawalki = 0;      // ile kawałków przyszło we wszystkich pobraniach razem
/** Cała treść pliku. Pobranie, które stoi (`cisza` sekund bez ani jednego bajtu, także w innych pobraniach, bo wolne łącze to nie postój), i zerwane rusza od nowa, najwyżej trzy próby. Odmowa serwera (404) od razu jest błędem. Sekundy liczą tyknięcia, a nie zegar, żeby przycięta strona nie wyglądała na postój. */
export async function pobierz(url, cisza = 15) {
  for (let nr = 1; ; nr++) { const a = new AbortController(); let odmowa, bylo = -1, stoi = 0; const straz = setInterval(() => { if (kawalki !== bylo) { bylo = kawalki; stoi = 0; } else if (++stoi >= cisza) a.abort(Error('stoi')); }, 1000);
    try { const o = await fetch(url, { signal: a.signal }); if (!o.ok) { odmowa = o.status < 500; throw Error(`${url}: ${o.status}`); }
      return await (o.body ? new Response(o.body.pipeThrough(new TransformStream({ transform(c, k) { kawalki++; k.enqueue(c); } }))) : o).arrayBuffer(); }
    catch (e) { if (odmowa || nr === 3) throw e; console.info('pobieram jeszcze raz', url, String(e)); } finally { clearInterval(straz); }
    await new Promise(f => setTimeout(f, 1000 * nr)); } }
/** Programy graficzne wszystkiego, co jest w scenie, składane w tle i naraz; bez tego każdy powstaje przy pierwszym rysowaniu, a gra na niego czeka (na Leśnej bazie 13 s z 24). `cel` musi być taki jak potem: na ekran i do tekstury idą inne programy. */
export function zloz(renderer, scena, kamera, cel = null) { const c = renderer.getRenderTarget(); renderer.setRenderTarget(cel); const p = renderer.compileAsync(scena, kamera); renderer.setRenderTarget(c); return Promise.race([p, new Promise(f => setTimeout(f, 2e4))]); }
/** Obraz liczony raz na karcie (atlas śladów, atlas krwi): rysuje się, gdy program jest gotowy. */
export async function atlas(renderer, cel, fragmentShader, uniforms = {}) { const s = new THREE.Scene(), k = new THREE.Camera(), kw = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader })); kw.frustumCulled = false; s.add(kw);
  await zloz(renderer, s, k, cel); const c = renderer.getRenderTarget(); renderer.setRenderTarget(cel); renderer.render(s, k); renderer.setRenderTarget(c); kw.geometry.dispose(); kw.material.dispose(); }
/** obrazy = false: sama budowa i klipy (np. ruch rąk dla postaci). */
export async function wczytaj(url, { obrazy: zObrazami = true } = {}) {
  let buf = await pobierz(url); const dl = new DataView(buf).getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, dl))), B = 28 + dl, baza = url.replace(/[^/]*$/, '');
  const dane = i => { const a = J.accessors[i], K = TYP[a.componentType], n = ILE[a.type]; if (a.bufferView === undefined) return [new K(a.count * n), n, a];
    const v = J.bufferViews[a.bufferView], p = B + (v.byteOffset || 0) + (a.byteOffset || 0), k = v.byteStride, w = n * K.BYTES_PER_ELEMENT;
    if (!k || k === w) return [new K(buf.slice(p, p + a.count * w)), n, a];
    const x = new Uint8Array(a.count * w), s = new Uint8Array(buf); for (let j = 0; j < a.count; j++) x.set(s.subarray(p + j * k, p + j * k + w), j * w); return [new K(x.buffer), n, a]; };
  const atr = i => { const [x, n, a] = dane(i); return new THREE.BufferAttribute(x, n, !!a.normalized); };
  const obrazy = {}, obraz = i => obrazy[i] ??= (async () => { const im = J.images[i]; let b; if (im.uri) b = await (await fetch(im.uri.startsWith('data:') ? im.uri : baza + im.uri)).blob(); else { const v = J.bufferViews[im.bufferView]; b = new Blob([new Uint8Array(buf, B + (v.byteOffset || 0), v.byteLength)], { type: im.mimeType }); }
    return createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); })();
  const tekstury = {}, tex = (t, kolor) => t && zObrazami ? tekstury[t.index + (kolor ? 'k' : '')+ (t.texCoord || 0)] ??= (async () => { const T = J.textures[t.index], s = J.samplers?.[T.sampler] || {}, x = new THREE.Texture(await obraz(T.source ?? T.extensions?.EXT_texture_webp?.source));
    const zaw = { 33071: THREE.ClampToEdgeWrapping, 33648: THREE.MirroredRepeatWrapping }; x.wrapS = zaw[s.wrapS] || THREE.RepeatWrapping; x.wrapT = zaw[s.wrapT] || THREE.RepeatWrapping;
    x.flipY = false; x.anisotropy = 8; x.channel = t.texCoord || 0; if (kolor) x.colorSpace = THREE.SRGBColorSpace; const tr = t.extensions?.KHR_texture_transform; if (tr) { x.repeat.fromArray(tr.scale || [1, 1]); x.offset.fromArray(tr.offset || [0, 0]); x.rotation = tr.rotation || 0; } return zwalniaj(x); })() : null;
  const maty = await Promise.all((J.materials || []).map(async m => { const p = m.pbrMetallicRoughness || {}, [map, orm, nor, ao, em] = await Promise.all([tex(p.baseColorTexture, true), tex(p.metallicRoughnessTexture), tex(m.normalTexture), tex(m.occlusionTexture), tex(m.emissiveTexture, true)]);
    const M = new THREE.MeshStandardMaterial({ name: m.name, map, roughnessMap: orm, metalnessMap: orm, normalMap: nor, aoMap: ao, emissiveMap: em, color: new THREE.Color().fromArray(p.baseColorFactor || [1, 1, 1]), roughness: p.roughnessFactor ?? 1, metalness: p.metallicFactor ?? 1,
      emissive: new THREE.Color().fromArray(m.emissiveFactor || [0, 0, 0]), emissiveIntensity: m.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1, alphaTest: m.alphaMode === 'MASK' ? m.alphaCutoff ?? .5 : 0, transparent: m.alphaMode === 'BLEND', opacity: p.baseColorFactor?.[3] ?? 1, side: m.doubleSided ? THREE.DoubleSide : THREE.FrontSide });
    if (M.alphaTest && map) map.alfa = { ...alfa(map.image), prog: M.alphaTest * 255 / M.opacity }; if (nor) M.normalScale.setScalar(m.normalTexture.scale ?? 1); M.userData = m.extras || {}; return M; }));
  const domyslny = new THREE.MeshStandardMaterial(), bezTan = new Map();
  const siatka = (i, skora) => J.meshes[i].primitives.map(p => { const G = new THREE.BufferGeometry(); for (const k in p.attributes) if (NAZWY[k]) G.setAttribute(NAZWY[k], atr(p.attributes[k])); if (p.indices !== undefined) G.setIndex(atr(p.indices)); if (!G.attributes.normal) G.computeVertexNormals();
    let M = maty[p.material] || domyslny; const kol = 'COLOR_0' in p.attributes, tan = 'TANGENT' in p.attributes;
    if (kol || (!tan && M.normalMap)) { const k = p.material + (kol ? 'c' : '') + (tan ? 't' : ''); if (!bezTan.has(k)) { const N = M.clone(); N.vertexColors = kol; if (!tan) N.normalScale.y *= -1; bezTan.set(k, N); } M = bezTan.get(k); }
    const S = skora ? new THREE.SkinnedMesh(G, M) : new THREE.Mesh(G, M); S.castShadow = S.receiveShadow = true; if (skora) S.frustumCulled = false; return S; });
  const wezly = J.nodes.map((n, i) => { const cz = n.mesh === undefined ? [] : siatka(n.mesh, n.skin !== undefined); let w;
    if (J.skins?.some(s => s.joints.includes(i))) { w = new THREE.Bone(); cz.forEach(c => w.add(c)); } else if (cz.length === 1) w = cz[0]; else { w = new THREE.Group(); cz.forEach(c => w.add(c)); }
    w.name = n.name || 'w' + i; if (n.matrix) { w.matrix.fromArray(n.matrix); w.matrix.decompose(w.position, w.quaternion, w.scale); } else { if (n.translation) w.position.fromArray(n.translation); if (n.rotation) w.quaternion.fromArray(n.rotation); if (n.scale) w.scale.fromArray(n.scale); }
    w.userData = n.extras || {}; return w; });
  J.nodes.forEach((n, i) => (n.children || []).forEach(d => wezly[i].add(wezly[d])));
  const scena = new THREE.Group(); (J.scenes[J.scene || 0].nodes || []).forEach(i => scena.add(wezly[i])); scena.updateMatrixWorld(true);
  J.nodes.forEach((n, i) => { if (n.skin === undefined) return; const s = J.skins[n.skin], odw = dane(s.inverseBindMatrices)[0], sz = new THREE.Skeleton(s.joints.map(j => wezly[j]), s.joints.map((_, j) => new THREE.Matrix4().fromArray(odw, j * 16)));
    wezly[i].traverse(x => { if (x.isSkinnedMesh) x.bind(sz, x.matrixWorld); }); });
  const klipy = Object.fromEntries((J.animations || []).map(a => [a.name, new THREE.AnimationClip(a.name, -1, a.channels.filter(c => c.target.path !== 'weights').map(c => { const s = a.samplers[c.sampler], w = wezly[c.target.node], t = dane(s.input)[0], v = dane(s.output)[0], q = c.target.path === 'rotation';
    const S = new (q ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack)(`${w.uuid}.${q ? 'quaternion' : c.target.path === 'scale' ? 'scale' : 'position'}`, t, v); if (s.interpolation === 'STEP') S.setInterpolation(THREE.InterpolateDiscrete); return S; }))]));
  buf = null;      // funkcje niżej trzymałyby cały plik w pamięci
  return { scena, klipy, wezel: n => wezly.find(w => w.name === n), wezly, materialy: maty, json: J };
}
export async function tekstura(url, { kolor = true, flipY = false, powtorz = false } = {}) { const x = new THREE.Texture(await createImageBitmap(new Blob([await pobierz(url)]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: flipY ? 'flipY' : 'none' })); x.flipY = false; if (kolor) x.colorSpace = THREE.SRGBColorSpace; if (powtorz) x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; return zwalniaj(x); }
export function swiatlo(M, t, mnoznik = 1) { t.channel = 1; M.lightMap = t; M.lightMapIntensity = mnoznik; M.needsUpdate = true; return M; }
