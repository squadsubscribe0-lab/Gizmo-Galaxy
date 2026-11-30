// Doorbuster Mart v3 models: soft, rounded, smooth-shaded "casual 3D" style
// matching the reference (Supermarket Idle). Every model is merged into one
// geometry with vertex colours and drawn with one shared material.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
export const MAT_GLASS = new THREE.MeshLambertMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.4, depthWrite: false });

export const C = {
  white: 0xffffff, offwhite: 0xe9eff7, cream: 0xfff1d6, black: 0x26262e, dark: 0x3c3a4a, ink: 0x5a5f78,
  grey: 0x9aa0b4, greyL: 0xd5d9e6, greyD: 0x6a6f84, lav: 0xc9cfe0, mauve: 0x9d86b0, mauveD: 0x7f6a93,
  red: 0xe8332a, redD: 0xb8241e, orange: 0xff8a2e, orangeD: 0xe86a12, orangeL: 0xffb36b, yellow: 0xffcf3a, gold: 0xf5b82e,
  green: 0x5fc85a, greenD: 0x3e9a45, money: 0x86d65e, moneyD: 0x5aae3e, tree: 0x4f9a5e, treeD: 0x3d7f4c,
  blue: 0x2f7fe0, blueD: 0x2457b0, navy: 0x2c3e75, sky: 0x9fd8ff, pink: 0xff9fc0, purple: 0x9a6be0, teal: 0x45c1b5,
  brown: 0x8a5a3a, wood: 0xc98d55, tan: 0xe6b77a, terra: 0xc9877a, terraD: 0xb06f62,
  skin1: 0xffd9bd, skin2: 0xf0b892, skin3: 0xc98a62, skin4: 0x8a5a3e, blush: 0xff9e9e,
};

const tmpColor = new THREE.Color();
export function P(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  tmpColor.setHex(color);
  const n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = tmpColor.r; col[i * 3 + 1] = tmpColor.g; col[i * 3 + 2] = tmpColor.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
export function merge(parts) { return mergeGeometries(parts, false); }

const box = new THREE.BoxGeometry(1, 1, 1);
const rbox = new RoundedBoxGeometry(1, 1, 1, 3, 0.12);
const rboxS = new RoundedBoxGeometry(1, 1, 1, 2, 0.05);
const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
const cone = new THREE.ConeGeometry(0.5, 1, 16);
const sph = new THREE.SphereGeometry(0.5, 16, 12);
const hemi = new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const torus = new THREE.TorusGeometry(0.5, 0.08, 8, 24);

export const B = (c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => P(box, c, x, y, z, rx, ry, rz, sx, sy, sz);
export const RB = (c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => P(rbox, c, x, y, z, rx, ry, rz, sx, sy, sz);
export const RS = (c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => P(rboxS, c, x, y, z, rx, ry, rz, sx, sy, sz);
export const Cy = (c, x, y, z, r, h, rx = 0, ry = 0, rz = 0) => P(cyl, c, x, y, z, rx, ry, rz, r * 2, h, r * 2);
export const S = (c, x, y, z, r, sx = 1, sy = 1, sz = 1) => P(sph, c, x, y, z, 0, 0, 0, r * 2 * sx, r * 2 * sy, r * 2 * sz);
export const H = (c, x, y, z, r, sx = 1, sy = 1, sz = 1, rx = 0) => P(hemi, c, x, y, z, rx, 0, 0, r * 2 * sx, r * 2 * sy, r * 2 * sz);
export const Co = (c, x, y, z, r, h, rx = 0, ry = 0, rz = 0) => P(cone, c, x, y, z, rx, ry, rz, r * 2, h, r * 2);
export const To = (c, x, y, z, r, rx = 0, ry = 0, rz = 0, sc = 1) => P(torus, c, x, y, z, rx, ry, rz, r * 2, r * 2, r * 2 * sc);
export function mesh(geo, cast = true, receive = false) { const m = new THREE.Mesh(geo, MAT); m.castShadow = cast; m.receiveShadow = receive; return m; }

// ============================================================ CHARACTERS
// Player: boy with a red cap, blue hoodie, dark trousers. Arms reach forward to hold the stack.
export function playerBodyGeo() {
  const skin = C.skin1, hood = C.blue, pants = C.dark;
  return merge([
    RB(hood, 0, 0.66, 0, 0.5, 0.48, 0.34),                 // torso
    RB(C.blueD, 0, 0.47, 0, 0.5, 0.12, 0.35),              // hoodie hem
    B(C.white, -0.09, 0.72, 0.172, 0.03, 0.18, 0.01), B(C.white, 0.09, 0.72, 0.172, 0.03, 0.18, 0.01), // drawstrings
    RB(pants, 0, 0.4, 0, 0.44, 0.14, 0.3),                 // hips
    // arms forward
    Cy(hood, -0.29, 0.72, 0.13, 0.075, 0.34, Math.PI / 2.4, 0, 0.05), Cy(hood, 0.29, 0.72, 0.13, 0.075, 0.34, Math.PI / 2.4, 0, -0.05),
    S(skin, -0.27, 0.78, 0.3, 0.075), S(skin, 0.27, 0.78, 0.3, 0.075),
    // head
    S(skin, 0, 1.12, 0.02, 0.27, 1, 0.95, 0.95),
    S(C.black, -0.09, 1.12, 0.25, 0.035, 1, 1.3, 0.6), S(C.black, 0.09, 1.12, 0.25, 0.035, 1, 1.3, 0.6),
    S(C.blush, -0.16, 1.05, 0.21, 0.045, 1, 0.6, 0.4), S(C.blush, 0.16, 1.05, 0.21, 0.045, 1, 0.6, 0.4),
    S(C.brown, 0, 1.12, -0.08, 0.265, 1.02, 0.9, 0.9),      // hair under cap
    H(C.red, 0, 1.18, 0.0, 0.29, 1.02, 0.9, 1.05),          // cap dome
    RS(C.red, 0, 1.2, 0.24, 0.36, 0.04, 0.26, -0.08),       // brim
    S(C.redD, 0, 1.44, 0, 0.04),
  ]);
}
export function legGeo(color = C.dark) {
  return merge([Cy(color, 0, -0.13, 0, 0.08, 0.26), RS(C.white, 0, -0.27, 0.04, 0.15, 0.08, 0.24), RS(C.greyD, 0, -0.305, 0.04, 0.16, 0.02, 0.25)]);
}

const SKINS = [C.skin1, C.skin2, C.skin3, C.skin4, C.skin1];
const SHIRTS = [0x5fb6ff, 0xff8fb0, 0x8ad66e, 0xffc94a, 0xb48cff, 0xff9f5a, 0x5fd6c6, 0xffffff, 0xff6b6b];
const PANTS = [0x3c5a9a, 0x3c3a4a, 0x8a6a4a, 0x7a7f94, 0xd98bb0, 0x4a8a7a];
const HAIRS = [0x2a2222, 0x7a4a2a, 0xf0c45a, 0xc0562c, 0xe8e0d8, 0x4a3020];

// Chibi shopper: big round head, small body. Style 0 bald, 1 short, 2 bob, 3 ponytail, 4 bun.
export function shopperGeo(rng, opts = {}) {
  const skin = opts.skin ?? SKINS[Math.floor(rng() * SKINS.length)];
  const shirt = opts.shirt ?? SHIRTS[Math.floor(rng() * SHIRTS.length)];
  const pants = opts.pants ?? PANTS[Math.floor(rng() * PANTS.length)];
  const hair = opts.hair ?? HAIRS[Math.floor(rng() * HAIRS.length)];
  const style = opts.style ?? Math.floor(rng() * 5);
  const s = opts.scale ?? 1;
  const p = [
    Cy(pants, -0.09, 0.15, 0, 0.075, 0.3), Cy(pants, 0.09, 0.15, 0, 0.075, 0.3),
    RS(C.white, -0.09, 0.03, 0.04, 0.13, 0.07, 0.2), RS(C.white, 0.09, 0.03, 0.04, 0.13, 0.07, 0.2),
    RB(shirt, 0, 0.5, 0, 0.42 * s, 0.42, 0.3 * s),
    RB(pants, 0, 0.33, 0, 0.4 * s, 0.1, 0.28 * s),
    Cy(shirt, -0.25 * s, 0.52, 0.02, 0.065, 0.3, 0.25, 0, 0.12), Cy(shirt, 0.25 * s, 0.52, 0.02, 0.065, 0.3, 0.25, 0, -0.12),
    S(skin, -0.27 * s, 0.38, 0.06, 0.065), S(skin, 0.27 * s, 0.38, 0.06, 0.065),
    S(skin, 0, 0.98, 0, 0.29),
    S(C.black, -0.095, 0.99, 0.255, 0.035, 1, 1.3, 0.6), S(C.black, 0.095, 0.99, 0.255, 0.035, 1, 1.3, 0.6),
    S(C.blush, -0.17, 0.92, 0.22, 0.045, 1, 0.6, 0.4), S(C.blush, 0.17, 0.92, 0.22, 0.045, 1, 0.6, 0.4),
  ];
  if (style === 1) p.push(H(hair, 0, 1.0, -0.02, 0.305, 1, 0.95, 1.0));
  if (style === 2) p.push(H(hair, 0, 0.98, -0.03, 0.315, 1.02, 1.0, 1.0), RB(hair, 0, 0.88, -0.12, 0.62, 0.32, 0.36));
  if (style === 3) p.push(H(hair, 0, 1.0, -0.02, 0.305, 1, 0.95, 1.0), S(hair, 0, 1.0, -0.33, 0.1, 1, 1.6, 1));
  if (style === 4) p.push(H(hair, 0, 1.0, -0.02, 0.305, 1, 0.95, 1.0), S(hair, 0, 1.3, -0.08, 0.12));
  if (opts.cap) p.push(H(opts.cap, 0, 1.06, 0, 0.3, 1.02, 0.85, 1.05), RS(opts.cap, 0, 1.08, 0.24, 0.34, 0.04, 0.24, -0.08));
  if (opts.badge) p.push(B(C.gold, -0.12, 0.6, 0.155, 0.07, 0.07, 0.01));
  if (opts.tie) p.push(B(C.red, 0, 0.56, 0.155, 0.06, 0.24, 0.01));
  return merge(p);
}

// ============================================================ GOODS
// kinds: egg, milk, chips, bread, soda, apple
export const GOODS = {
  egg:   { name: 'Eggs',   color: 0xfff1d6, stand: 'crate', buy: 30,  sell: 9,  css: '#f5e6c8' },
  milk:  { name: 'Milk',   color: 0x4f8ff0, stand: 'tier',  buy: 45,  sell: 13, css: '#4f8ff0' },
  chips: { name: 'Chips',  color: 0xffcf3a, stand: 'rack',  buy: 60,  sell: 17, css: '#ffcf3a' },
  bread: { name: 'Bread',  color: 0xe6b77a, stand: 'crate', buy: 85,  sell: 24, css: '#e6b77a' },
  soda:  { name: 'Soda',   color: 0xe8332a, stand: 'tier',  buy: 110, sell: 31, css: '#e8332a' },
  apple: { name: 'Apples', color: 0xe8332a, stand: 'crate', buy: 150, sell: 42, css: '#59c24a' },
};
export function itemGeo(kind) {
  switch (kind) {
    case 'egg': return merge([S(0xfff3e0, 0, 0.11, 0, 0.1, 1, 1.25, 1)]);
    case 'milk': return merge([Cy(C.white, 0, 0.11, 0, 0.065, 0.2), Cy(C.blue, 0, 0.1, 0, 0.068, 0.08), Cy(C.white, 0, 0.23, 0, 0.035, 0.05), Cy(C.blue, 0, 0.27, 0, 0.04, 0.03)]);
    case 'chips': return merge([RS(C.yellow, 0, 0.13, 0, 0.18, 0.24, 0.07), RS(C.red, 0, 0.13, 0.036, 0.12, 0.08, 0.01), B(0xffe27a, 0, 0.26, 0, 0.17, 0.02, 0.05)]);
    case 'bread': return merge([RB(0xe6b77a, 0, 0.08, 0, 0.26, 0.14, 0.15), S(0xd89e5a, 0, 0.13, 0, 0.1, 1.3, 0.5, 0.8)]);
    case 'soda': return merge([Cy(C.red, 0, 0.1, 0, 0.055, 0.19), Cy(C.greyL, 0, 0.2, 0, 0.05, 0.015), B(C.white, 0, 0.1, 0.054, 0.06, 0.035, 0.005)]);
    case 'apple': return merge([S(0xe8332a, 0, 0.1, 0, 0.1, 1, 0.92, 1), Cy(C.brown, 0, 0.2, 0, 0.01, 0.06), S(C.green, 0.04, 0.21, 0, 0.035, 1.4, 0.4, 0.8)]);
  }
}
// carried / stored pack: a tray or bundle that reads clearly in a stack
export function packGeo(kind) {
  const p = [];
  switch (kind) {
    case 'egg': p.push(RS(0xd9c2a0, 0, 0.04, 0, 0.38, 0.08, 0.26)); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) p.push(S(0xfff3e0, -0.12 + i * 0.12, 0.12, -0.06 + j * 0.12, 0.055, 1, 1.2, 1)); break;
    case 'milk': for (let i = 0; i < 3; i++) p.push(Cy(C.white, -0.12 + i * 0.12, 0.1, 0, 0.055, 0.2), Cy(C.blue, -0.12 + i * 0.12, 0.09, 0, 0.058, 0.07), Cy(C.blue, -0.12 + i * 0.12, 0.22, 0, 0.03, 0.04)); p.push(RS(C.orange, 0, 0.1, 0, 0.4, 0.1, 0.14)); break;
    case 'chips': p.push(RS(C.yellow, 0, 0.12, 0, 0.32, 0.24, 0.1), RS(C.red, 0, 0.12, 0.052, 0.2, 0.09, 0.01)); break;
    case 'bread': p.push(RB(0xe6b77a, 0, 0.08, 0, 0.36, 0.15, 0.2), S(0xd89e5a, 0, 0.13, 0, 0.14, 1.2, 0.45, 0.8)); break;
    case 'soda': for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) p.push(Cy(C.red, -0.07 + i * 0.14, 0.1, -0.07 + j * 0.14, 0.06, 0.19)); p.push(B(C.white, 0, 0.11, 0, 0.3, 0.05, 0.3)); break;
    case 'apple': p.push(RS(C.wood, 0, 0.06, 0, 0.38, 0.12, 0.26)); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) p.push(S(0xe8332a, -0.12 + i * 0.12, 0.15, -0.06 + j * 0.12, 0.06)); break;
  }
  return merge(p);
}

// ============================================================ STANDS
// crate: orange tray with 3x2 compartments + round sign on a pole (reference fruit stand)
export function crateStandGeo() {
  const O = C.orange, D = C.orangeD;
  const p = [RB(C.ink, 0, 0.12, 0, 1.9, 0.24, 1.3), RB(O, 0, 0.42, 0, 1.9, 0.42, 1.3), RS(D, 0, 0.64, 0, 1.94, 0.06, 1.34)];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) p.push(RS(C.orangeL, -0.6 + i * 0.6, 0.62, -0.3 + j * 0.6, 0.5, 0.04, 0.5));
  p.push(Cy(C.ink, 0.8, 1.0, -0.55, 0.035, 0.8), Cy(O, 0.8, 1.55, -0.55, 0.26, 0.08, Math.PI / 2, 0, 0), Cy(C.white, 0.8, 1.55, -0.5, 0.2, 0.02, Math.PI / 2, 0, 0));
  return merge(p);
}
export function crateSlots() {
  const s = [];
  for (let l = 0; l < 2; l++) for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) s.push(new THREE.Vector3(-0.6 + i * 0.6 + (k ? 0.1 : -0.1), 0.66 + l * 0.18, -0.3 + j * 0.6 + (k ? 0.06 : -0.06)));
  return s; // 24
}
// tier: two orange trays stacked with a pole sign (reference bottle stand)
export function tierStandGeo() {
  const O = C.orange, D = C.orangeD;
  return merge([
    RB(C.ink, 0, 0.12, 0, 1.9, 0.24, 1.2), RB(0xffd2a8, 0, 0.3, 0, 1.8, 0.14, 1.1),
    RB(O, 0, 0.45, 0.2, 1.9, 0.16, 0.7), RS(D, 0, 0.53, 0.2, 1.94, 0.03, 0.74),
    RB(O, 0, 0.82, -0.25, 1.9, 0.16, 0.6), RS(D, 0, 0.9, -0.25, 1.94, 0.03, 0.64), RB(C.ink, 0, 0.6, -0.25, 1.7, 0.4, 0.5),
    Cy(C.ink, 0, 1.15, -0.5, 0.035, 0.6), Cy(O, 0, 1.6, -0.5, 0.26, 0.08, Math.PI / 2, 0, 0), Cy(C.white, 0, 1.6, -0.45, 0.2, 0.02, Math.PI / 2, 0, 0),
  ]);
}
export function tierSlots() {
  const s = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) s.push(new THREE.Vector3(-0.75 + i * 0.3, 0.55, 0.05 + j * 0.3));
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) s.push(new THREE.Vector3(-0.75 + i * 0.3, 0.92, -0.38 + j * 0.25));
  return s; // 24
}
// rack: purple-grey wire cart with red shelves (reference chips rack)
export function rackStandGeo() {
  const W = 0x8a7f9c, p = [];
  for (const x of [-0.85, 0.85]) for (const z of [-0.45, 0.45]) { p.push(Cy(W, x, 0.75, z, 0.03, 1.4), S(C.dark, x, 0.06, z, 0.06)); }
  for (const y of [0.25, 0.7, 1.15]) { p.push(RS(C.red, 0, y, 0, 1.7, 0.06, 0.9), RS(W, 0, y + 0.18, 0.45, 1.72, 0.025, 0.025), RS(W, 0, y + 0.18, -0.45, 1.72, 0.025, 0.025)); }
  for (let i = 0; i < 7; i++) p.push(Cy(W, -0.78 + i * 0.26, 0.75, -0.45, 0.012, 1.3));
  p.push(RS(W, 0, 1.45, 0, 1.75, 0.03, 0.95), RS(C.yellow, 0, 1.75, -0.4, 0.5, 0.34, 0.06), RS(C.red, 0, 1.75, -0.36, 0.3, 0.12, 0.01));
  return merge(p);
}
export function rackSlots() {
  const s = [];
  for (const y of [0.28, 0.73, 1.18]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s.push(new THREE.Vector3(-0.6 + i * 0.4, y, -0.18 + j * 0.36));
  return s; // 24
}

// ============================================================ STORE FIXTURES
export function counterGeo() {
  return merge([
    RB(C.terra, 0, 0.1, 0, 2.5, 0.2, 1.0), RB(C.offwhite, 0, 0.5, 0, 2.4, 0.7, 0.9), RS(C.greyL, 0, 0.87, 0, 2.5, 0.06, 1.0),
    RB(C.dark, 0.5, 1.02, -0.1, 0.5, 0.24, 0.4), RB(C.ink, 0.5, 1.2, -0.25, 0.42, 0.24, 0.06, -0.3), RS(C.sky, 0.5, 1.2, -0.22, 0.34, 0.16, 0.01, -0.3),
    RB(C.black, -0.55, 0.92, 0.05, 0.9, 0.04, 0.5), RB(0xd9b48a, -0.3, 1.05, 0.05, 0.22, 0.28, 0.16),
  ]);
}
export function billGeo() { return merge([RS(C.money, 0, 0.035, 0, 0.42, 0.07, 0.24), RS(C.moneyD, 0, 0.072, 0, 0.16, 0.004, 0.16)]); }
export function arrowGeo() { return merge([Co(C.green, 0, 0, 0, 0.3, 0.42, Math.PI, 0, 0), RB(C.green, 0, 0.36, 0, 0.24, 0.42, 0.24), Co(0x7fe07a, 0, 0.02, 0, 0.18, 0.2, Math.PI, 0, 0)]); }
export function shutterGeo() {
  const p = [RB(C.offwhite, 0, 1.15, 0, 0.3, 2.3, 2.6)];
  for (let i = 0; i < 9; i++) p.push(RS(0x7a4a4a, 0.16, 0.2 + i * 0.22, 0, 0.04, 0.2, 2.2));
  p.push(RB(C.blue, 0.38, 2.15, 0, 0.6, 0.12, 2.6, 0, 0, -0.5), RB(0x5fa0ff, 0.42, 2.1, 0, 0.5, 0.02, 2.5, 0, 0, -0.5));
  return merge(p);
}
export function lampGeo() { return merge([Cy(C.mauveD, 0, 0.1, 0, 0.18, 0.2), Cy(C.mauve, 0, 1.2, 0, 0.06, 2.2), RB(C.mauveD, 0, 2.35, 0, 0.3, 0.1, 0.3), RB(C.yellow, 0, 2.52, 0, 0.26, 0.3, 0.26), Co(C.mauveD, 0, 2.75, 0, 0.2, 0.2)]); }
export function plantGeo() { return merge([Cy(C.blue, 0, 0.22, 0, 0.2, 0.44), Cy(C.blueD, 0, 0.45, 0, 0.22, 0.04), Co(C.green, -0.05, 0.85, 0, 0.08, 0.8, 0, 0, 0.3), Co(C.greenD, 0.08, 0.8, 0.05, 0.07, 0.7, 0.2, 0, -0.35), Co(C.green, 0, 0.9, -0.06, 0.07, 0.9, -0.3, 0, 0)]); }
export function treeGeo() { return merge([Cy(C.brown, 0, 0.6, 0, 0.16, 1.2), S(C.tree, 0, 1.9, 0, 1.0, 1, 0.95, 1), S(C.treeD, 0.5, 1.5, 0.3, 0.6), S(C.tree, -0.45, 1.6, -0.2, 0.6)]); }
export function extinguisherGeo() { return merge([RB(C.orangeD, 0, 0, 0, 0.06, 0.4, 0.3), Cy(C.red, 0.1, -0.05, 0, 0.08, 0.32), Cy(C.dark, 0.1, 0.14, 0, 0.04, 0.06)]); }
export function benchGeo() { return merge([RB(C.wood, 0, 0.45, 0, 1.8, 0.1, 0.5), RB(C.wood, 0, 0.75, -0.22, 1.8, 0.32, 0.08), RB(C.ink, -0.75, 0.22, 0, 0.1, 0.45, 0.4), RB(C.ink, 0.75, 0.22, 0, 0.1, 0.45, 0.4)]); }
export function carGeo(color) {
  const p = [RB(color, 0, 0.45, 0, 1.6, 0.5, 3.0), RB(color, 0, 0.88, -0.1, 1.4, 0.45, 1.6), RB(C.sky, 0, 0.9, -0.1, 1.42, 0.3, 1.3)];
  for (const z of [-1.0, 1.0]) for (const x of [-0.78, 0.78]) p.push(Cy(C.black, x, 0.28, z, 0.28, 0.2, 0, 0, Math.PI / 2));
  return merge(p);
}
export function deskGeo() {
  return merge([RB(C.orange, 0, 0.45, 0, 1.4, 0.08, 0.7), RB(C.orangeD, -0.55, 0.22, 0, 0.1, 0.44, 0.6), RB(C.orangeD, 0.55, 0.22, 0, 0.1, 0.44, 0.6),
    RB(C.dark, 0.1, 0.72, -0.15, 0.5, 0.34, 0.04), RB(C.white, -0.35, 0.5, 0.05, 0.3, 0.02, 0.22),
    Cy(C.dark, 0, 0.25, 0.7, 0.04, 0.4), RB(C.blueD, 0, 0.48, 0.7, 0.5, 0.08, 0.5), RB(C.blueD, 0, 0.8, 0.95, 0.5, 0.55, 0.08)]);
}
export function giftBoxGeo() { return merge([RB(C.orange, 0, 0.3, 0, 0.7, 0.6, 0.7), RB(C.orangeD, 0, 0.62, 0, 0.76, 0.1, 0.76), RB(C.yellow, 0, 0.32, 0, 0.12, 0.64, 0.72)]); }
