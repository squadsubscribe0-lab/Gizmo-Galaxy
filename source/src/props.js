// Blender-made props (props.glb): gadgets, stands, counter, office furniture, decor, town buildings.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import propsBytes from './assets/props.glb';

export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const src = {};
const cache = new Map();

export async function loadProps() {
  const buf = propsBytes.buffer.slice(propsBytes.byteOffset, propsBytes.byteOffset + propsBytes.byteLength);
  const gltf = await new GLTFLoader().parseAsync(buf, '');
  gltf.scene.traverse((o) => { if (o.isMesh) src[o.name] = o.geometry; });
}

// geometry by name; keys: { a: hex, b: hex } replace the magenta / cyan key colours
export function geo(name, keys = {}) {
  const id = name + JSON.stringify(keys);
  if (cache.has(id)) return cache.get(id);
  const s = src[name];
  if (!s) throw new Error('missing prop ' + name);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', s.getAttribute('position'));
  g.setAttribute('normal', s.getAttribute('normal'));
  if (s.index) g.setIndex(s.index);
  const c = s.getAttribute('color'), n = c.count, out = new Float32Array(n * 3);
  const ka = keys.a != null ? new THREE.Color().setHex(keys.a) : null, kb = keys.b != null ? new THREE.Color().setHex(keys.b) : null;
  const t = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const r = c.getX(i), gg = c.getY(i), b = c.getZ(i);
    if (ka && r > 0.95 && gg < 0.05 && b > 0.95) t.copy(ka);
    else if (kb && r < 0.05 && gg > 0.95 && b > 0.95) t.copy(kb);
    else t.setRGB(r, gg, b, THREE.SRGBColorSpace); // Blender wrote sRGB values
    out[i * 3] = t.r; out[i * 3 + 1] = t.g; out[i * 3 + 2] = t.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  g.computeBoundingSphere();
  cache.set(id, g);
  return g;
}

export function mesh(name, keys, cast = true) {
  const m = new THREE.Mesh(geo(name, keys), MAT);
  m.castShadow = cast; m.receiveShadow = true;
  return m;
}
