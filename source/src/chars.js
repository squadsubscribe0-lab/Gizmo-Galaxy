// Blender-made characters: one skinned GLB (player, shopper base, hair variants)
// sharing one rig with Walk / Idle / CarryWalk / CarryIdle / Cheer clips.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import glbBytes from './assets/characters.glb';

const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
let gltf = null;
const clips = {};
const variantCache = new Map();

export async function loadCharacters() {
  const buf = glbBytes.buffer.slice(glbBytes.byteOffset, glbBytes.byteOffset + glbBytes.byteLength);
  gltf = await new GLTFLoader().parseAsync(buf, '');
  for (const c of gltf.animations) clips[c.name] = c;
}

function findMesh(root, name) { let m = null; root.traverse((o) => { if (o.isSkinnedMesh && o.name === name) m = o; }); return m; }
function sourceGeo(name) { return findMesh(gltf.scene, name).geometry; }

// key colours painted in Blender -> real colours
const KEYS = [['skin', 1, 1, 0], ['shirt', 1, 0, 1], ['pants', 0, 1, 1], ['hair', 0, 0, 1]];
function recolor(geo, cols) {
  const src = geo.getAttribute('color'), n = src.count, out = new Float32Array(n * 3);
  const tmp = new THREE.Color(), lin = {};
  for (const k in cols) lin[k] = new THREE.Color().setHex(cols[k]);
  for (let i = 0; i < n; i++) {
    const r = src.getX(i), g = src.getY(i), b = src.getZ(i);
    let c = null;
    for (const [name, kr, kg, kb] of KEYS) if (lin[name] && Math.abs(r - kr) < 0.06 && Math.abs(g - kg) < 0.06 && Math.abs(b - kb) < 0.06) { c = lin[name]; break; }
    // Blender exported these as sRGB values: convert to the linear working space
    if (c) tmp.copy(c); else tmp.setRGB(r, g, b, THREE.SRGBColorSpace);
    out[i * 3] = tmp.r; out[i * 3 + 1] = tmp.g; out[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return geo;
}
function clean(geo) {
  const g = geo.clone();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'skinIndex', 'skinWeight'].includes(k)) g.deleteAttribute(k);
  const c = g.getAttribute('color');
  if (c.itemSize === 4 || c.normalized || !(c.array instanceof Float32Array)) {
    const out = new Float32Array(c.count * 3);
    for (let i = 0; i < c.count; i++) { out[i * 3] = c.getX(i); out[i * 3 + 1] = c.getY(i); out[i * 3 + 2] = c.getZ(i); }
    g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  }
  // skin attributes as float/uint16 consistent types for merging
  return g;
}

// body + chosen hair merged into one geometry, recoloured
function variantGeo(opts) {
  const key = JSON.stringify(opts);
  if (variantCache.has(key)) return variantCache.get(key);
  const parts = [clean(sourceGeo('Shopper'))];
  if (opts.hairStyle && opts.hairStyle !== 'none') parts.push(clean(sourceGeo('Hair_' + opts.hairStyle)));
  const g = recolor(parts.length > 1 ? mergeGeometries(parts, false) : parts[0], opts);
  g.computeBoundingSphere();
  variantCache.set(key, g);
  return g;
}

// A character instance: { root, mixer, play(name) }
function makeInstance(meshName, geo) {
  const root = SkeletonUtils.clone(gltf.scene);
  let keep = null;
  const drop = [];
  root.traverse((o) => { if (o.isSkinnedMesh) { if (o.name === meshName) keep = o; else drop.push(o); } });
  for (const o of drop) o.parent.remove(o);
  if (geo) keep.geometry = geo;
  keep.material = MAT; keep.castShadow = true; keep.frustumCulled = false;
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const name in clips) actions[name] = mixer.clipAction(clips[name]);
  const inst = { root, mixer, actions, current: null };
  inst.play = (name, fade = 0.15, speed = 1) => {
    const a = actions[name]; if (!a) return;
    a.timeScale = speed;
    if (inst.current === name) return;
    const prev = inst.current ? actions[inst.current] : null;
    a.reset();
    if (name === 'Cheer') { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = false; }
    a.play();
    if (prev) prev.crossFadeTo(a, fade, false);
    inst.current = name;
  };
  inst.play('Idle', 0);
  mixer.update(Math.random());
  return inst;
}

let playerGeo = null;
export function makePlayer() { if (!playerGeo) { playerGeo = recolor(clean(sourceGeo('Player')), {}); playerGeo.computeBoundingSphere(); } return makeInstance('Player', playerGeo); }

const SKINS = [0xffd9bd, 0xf3c09a, 0xd69a70, 0x9a6444, 0xffe2cc];
const SHIRTS = [0x5fb6ff, 0xff8fb0, 0x8ad66e, 0xffc94a, 0xb48cff, 0xff9f5a, 0x5fd6c6, 0xf4f4f4, 0xff6b6b, 0x7f8cff];
const PANTS = [0x3c5a9a, 0x3a3850, 0x8a6a4a, 0x7a7f94, 0xd98bb0, 0x4a8a7a, 0x2f4f7a];
const HAIRS = [0x2a2222, 0x7a4a2a, 0xf0c45a, 0xc0562c, 0xe8e0d8, 0x4a3020, 0xffb3c8];
const STYLES = ['none', 'short', 'short', 'bob', 'pony', 'bun'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function randomShopperLook() {
  return { skin: pick(SKINS), shirt: pick(SHIRTS), pants: pick(PANTS), hair: pick(HAIRS), hairStyle: pick(STYLES) };
}
export function makeShopper(look = randomShopperLook()) { return makeInstance('Shopper', variantGeo(look)); }

export const STAFF_LOOKS = {
  cashier: { skin: 0xf3c09a, shirt: 0x2c3e75, pants: 0x3a3850, hair: 0x2c3e75, hairStyle: 'cap' },
  stocker: { skin: 0xffd9bd, shirt: 0x5fc85a, pants: 0x3a3850, hair: 0xff8a2e, hairStyle: 'cap' },
  buyer: { skin: 0xd69a70, shirt: 0xffcf3a, pants: 0x8a6a4a, hair: 0x3e9a45, hairStyle: 'cap' },
  manager: { skin: 0xffe2cc, shirt: 0xf4f4f4, pants: 0x3a3850, hair: 0x7a4a2a, hairStyle: 'bob' },
  guard: { skin: 0xc68c62, shirt: 0x23232b, pants: 0x23232b, hair: 0x1f1f2a, hairStyle: 'cap' },
  greeter: { skin: 0xffd9bd, shirt: 0xff4fa3, pants: 0x3a3850, hair: 0x7a3a1a, hairStyle: 'bun' },
  promoter: { skin: 0xf3c09a, shirt: 0xffd23f, pants: 0x2f7fe0, hair: 0xe8332a, hairStyle: 'pony' },
  driver: { skin: 0xa8714a, shirt: 0x8a5a3a, pants: 0x3a3850, hair: 0xffcf3a, hairStyle: 'cap' },
  accountant: { skin: 0xffe2cc, shirt: 0x9fd8ff, pants: 0x3a3850, hair: 0x2a2a33, hairStyle: 'short' },
  technician: { skin: 0xd69a70, shirt: 0xff8a2e, pants: 0x3a3850, hair: 0x23232b, hairStyle: 'cap' },
};
export function makeStaff(role) { return makeInstance('Shopper', variantGeo(STAFF_LOOKS[role])); }
