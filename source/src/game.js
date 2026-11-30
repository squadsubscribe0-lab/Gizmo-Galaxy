// GIZMO GALAXY (Doorbuster Gadgets) - Black Friday gadget store. Web / YouTube Playables build.
// Loop: GET GOODS -> storage pallets -> carry to display stands -> shoppers -> checkout -> collect money.
// Big store with a locked East Wing, Manager + HR rooms with working staff, a recycle bin, shopping carts,
// and a living town: traffic lights, cars that stop, pedestrians, birds, a fountain park and six shops.
import * as THREE from 'three';
import * as M from './models.js';
import * as TX from './textures.js';
import * as UI from './ui.js';
import * as SDK from './sdk.js';
import * as CH from './chars.js';
import * as PR from './props.js';
import { Nav } from './nav.js';
import { loadIcons, iconHTML, hasIcon } from './icons.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sfx, unlockAudio, pauseAudio, resumeAudio, setRushMusic, setYtAudioEnabled, setMusicOn, setSfxOn } from './audio.js';

const V = (x, z) => new THREE.Vector3(x, 0, z);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const STORE_NAME = 'GIZMO GALAXY';

// ============================================================ GOODS
export const GOODS = {
  headphones: { name: 'Headphones', stand: 'table', buy: 40, sell: 12, accent: 0xe8332a, scale: 1.5 },
  phone:      { name: 'Phones', stand: 'glass', buy: 70, sell: 20, accent: 0x2f7fe0, scale: 1.4 },
  gamepad:    { name: 'Gamepads', stand: 'table', buy: 100, sell: 28, accent: 0x8a5be0, scale: 1.5 },
  speaker:    { name: 'Speakers', stand: 'shelf', buy: 140, sell: 38, accent: 0x2fb3a5, scale: 1.25 },
  laptop:     { name: 'Laptops', stand: 'table', buy: 220, sell: 58, accent: 0x5fc85a, scale: 1.25 },
  tv:         { name: 'TVs', stand: 'tvwall', buy: 320, sell: 84, accent: 0xff8a2e, scale: 1.0 },
  vr:         { name: 'VR Headsets', stand: 'pedestal', buy: 420, sell: 110, accent: 0xff4fa3, scale: 1.15, wing: true },
  console:    { name: 'Game Consoles', stand: 'table', buy: 520, sell: 135, accent: 0xf4f4f4, scale: 1.1, wing: true },
  watch:      { name: 'Smartwatches', stand: 'glass', buy: 600, sell: 155, accent: 0xff9fc0, scale: 1.5, wing: true },
  drone:      { name: 'Drones', stand: 'pedestal', buy: 700, sell: 180, accent: 0x3a3d4e, scale: 1.0, wing: true },
  camera:     { name: 'Cameras', stand: 'glass', buy: 820, sell: 210, accent: 0x23232b, scale: 1.25, wing: true },
};
const KINDS = Object.keys(GOODS);
const STAND_ACCENT = { table: 0x2bc4d6, glass: 0x4b3f8f, shelf: 0x7a4cff, tvwall: 0x2c3e75, pedestal: 0xff4fa3 };

// ============================================================ LAYOUT
// main store x -18..18, east wing x 18..36, back wall z -24, front wall z 18 (door x -2.5..2.5)
const STAND_POS = { headphones: [-11, -10], phone: [0, -10], gamepad: [11, -10], speaker: [-11, -2], laptop: [0, -2], tv: [11, -2],
  vr: [22.5, -10], console: [31.5, -10], watch: [27, -6], drone: [22.5, -2], camera: [31.5, -2] };
const ROW_A = [-15.6, -12.4, -9.2, -6.0, -2.8, 0.4], ROW_B = [-15.6, -12.4, -9.2, -6.0, -2.8];
const MAT_POS = {}; ['headphones', 'phone', 'gamepad', 'speaker', 'laptop', 'tv'].forEach((k, i) => { MAT_POS[k] = [ROW_A[i], -21.9]; }); ['vr', 'console', 'watch', 'drone', 'camera'].forEach((k, i) => { MAT_POS[k] = [ROW_B[i], -18.3]; });
const GET_GOODS = { x: 1.2, z: -18.3, w: 2.8, d: 1.6 };
const RECYCLE = { x: 4.3, z: -21.4, w: 1.4, d: 1.2, binX: 4.3, binZ: -23.0 };
const CHECKOUTS = [{ id: 'checkout1', x: -11, z: 9, side: -1 }, { id: 'checkout2', x: 11, z: 9, side: 1 }, { id: 'checkout3', x: 27, z: 9, side: 1, wing: true }, { id: 'repair', x: 21.5, z: -20, side: 1, wing: true, repair: true }];
const CART_BAY = { x: -15.5, z: 13.5 }, CART_SPOT = V(-13.9, 13.5);
const TOWN = [
  { id: 'depot', sign: 'DEPOT', title: 'Wholesale Depot', x: -35, wall: 0x7fb2e0, roof: 0x2c3e75, b: 1 },
  { id: 'furniture', sign: 'FURNITURE', title: 'Fun Furniture', x: -21, wall: 0xf4b183, roof: 0x2fb3a5, b: 2 },
  { id: 'ads', sign: 'AD AGENCY', title: 'Ad Agency', x: -7, wall: 0xb4a7d6, roof: 0xe8332a, b: 1 },
  { id: 'cafe', sign: 'CAFE', title: 'Corner Cafe', x: 7, wall: 0xffe08a, roof: 0x8a5a3a, b: 2 },
  { id: 'gym', sign: 'GYM', title: 'Power Gym', x: 21, wall: 0xff9a8a, roof: 0x3a3d4e, b: 1 },
  { id: 'bank', sign: 'BANK', title: 'Galaxy Bank', x: 35, wall: 0xd6e4f0, roof: 0x3e9a45, b: 2 },
];
const TOWN_ICON = { depot: 'depot', furniture: 'sofa', ads: 'billboard', cafe: 'coffee', gym: 'dumbbell', bank: 'bank' };
const SHOP_Z = 38.5, ROAD = { z0: 22.5, z1: 30.5 }, LANES = [{ z: 24.5, dir: 1 }, { z: 28.5, dir: -1 }];
const BOUNDS = { x0: -47, x1: 47, z0: -27, z1: 41 };

// ============================================================ BALANCE
const UPG = {
  cap:      { name: 'Carry capacity', max: 9, base: 60,  mult: 1.6, val: (l) => [4, 6, 8, 10, 12, 14, 16, 18, 20, 24][l], show: (v) => v + ' boxes' },
  speed:    { name: 'Move speed',     max: 9, base: 80,  mult: 1.6, val: (l) => 1 + 0.6 * l / 9, show: (v) => '+' + Math.round((v - 1) * 100) + '%' },
  stand:    { name: 'Stand size',     max: 3, base: 180, mult: 2.2, val: (l) => [6, 8, 10, 12][l], show: (v) => v + ' items' },
  checkout: { name: 'Checkout speed', max: 4, base: 180, mult: 2.0, val: (l) => 1 + 0.25 * l, show: (v) => 'x' + v.toFixed(2) },
  price:    { name: 'Sell prices',    max: 4, base: 300, mult: 2.1, val: (l) => 1 + 0.2 * l, show: (v) => '+' + Math.round((v - 1) * 100) + '%' },
  staffSpd: { name: 'Staff speed',    max: 4, base: 300, mult: 1.9, val: (l) => 1 + 0.15 * l, show: (v) => '+' + Math.round((v - 1) * 100) + '%' },
  staffCap: { name: 'Staff carry',    max: 4, base: 300, mult: 1.9, val: (l) => [3, 5, 7, 9, 12][l], show: (v) => v + ' boxes' },
};
const PERKS = {
  income:  { name: 'Better margins', desc: '+10% income per level', max: 5 },
  skill:   { name: 'Loud voice', desc: 'SALE! recharges 10% faster', max: 5 },
  offline: { name: 'Night shift', desc: '+1 hour of earnings while away', max: 7 },
};
const UNLOCKS = [
  { id: 'phone', cost: 300, label: 'Phones' },
  { id: 'gamepad', cost: 800, label: 'Gamepads' },
  { id: 'checkout2', cost: 1400, label: 'Checkout', x: 11, z: 9 },
  { id: 'carts', cost: 1800, label: 'Carts', x: CART_BAY.x, z: CART_BAY.z },
  { id: 'speaker', cost: 2600, label: 'Speakers' },
  { id: 'laptop', cost: 4200, label: 'Laptops' },
  { id: 'tv', cost: 7000, label: 'TVs' },
  { id: 'wing', cost: 15000, label: 'East Wing', x: 16.4, z: -10.5, big: true },
  { id: 'vr', cost: 9000, label: 'VR Headsets', wing: true },
  { id: 'console', cost: 12000, label: 'Consoles', wing: true },
  { id: 'checkout3', cost: 14000, label: 'Checkout', x: 27, z: 9, wing: true },
  { id: 'repair', cost: 18000, label: 'Repair Center', x: 22.5, z: -16.3, wing: true },
  { id: 'watch', cost: 17000, label: 'Watches', wing: true },
  { id: 'gaming', cost: 28000, label: 'Gaming Zone', x: 31.5, z: -16.3, wing: true },
  { id: 'drone', cost: 21000, label: 'Drones', wing: true },
  { id: 'camera', cost: 26000, label: 'Cameras', wing: true },
];
const STAFF = {
  cashier1: { name: 'Cashier', role: 'cashier', checkout: 'checkout1', cost: 300, req: 'phone', desc: 'Works the first counter' },
  stocker1: { name: 'Stocker', role: 'stocker', cost: 800, req: 'gamepad', desc: 'Fills empty stands from storage' },
  buyer:    { name: 'Buyer', role: 'buyer', cost: 1600, req: 'checkout2', desc: 'Orders stock when storage runs low' },
  cashier2: { name: 'Cashier 2', role: 'cashier', checkout: 'checkout2', cost: 1800, req: 'checkout2', desc: 'Works the second counter' },
  stocker2: { name: 'Stocker 2', role: 'stocker', cost: 4000, req: 'speaker', desc: 'A second pair of hands' },
  manager:  { name: 'Floor Manager', role: 'manager', cost: 6000, req: 'laptop', desc: 'Collects money from the counters' },
  stocker3: { name: 'Stocker 3', role: 'stocker', cost: 10000, req: 'wing', desc: 'Keeps the East Wing stocked' },
  cashier3: { name: 'Cashier 3', role: 'cashier', checkout: 'checkout3', cost: 12000, req: 'checkout3', desc: 'Works the East Wing counter' },
  greeter:  { name: 'Greeter', role: 'greeter', cost: 2000, req: 'carts', desc: 'Waves at the door: shoppers +10% patience' },
  guard:    { name: 'Security Guard', role: 'guard', cost: 3000, req: 'speaker', desc: 'Keeps the Rush calm: anger builds 40% slower' },
  promoter: { name: 'Street Promoter', role: 'promoter', cost: 4500, req: 'laptop', desc: 'Waves a SALE sign outside: +15% shoppers' },
  driver:   { name: 'Delivery Driver', role: 'driver', cost: 8000, req: 'tv', desc: 'Brings 15 boxes at a time, 33% cheaper' },
  accountant: { name: 'Accountant', role: 'accountant', cost: 11000, req: 'wing', desc: 'Works in the Manager room: +10% income' },
  technician: { name: 'Technician', role: 'cashier', look: 'technician', checkout: 'repair', cost: 15000, req: 'repair', desc: 'Fixes gadgets at the Repair Center' },
};
const DECOR = {
  plants:  { name: 'Potted plants', cost: 300, desc: '+10% shopper patience', icon: '🪴', pic: 'plant', prop: 'plant', at: [[-17.1, -13.9, 0], [17.1, -13.9, 0], [-17.1, 17.1, 0], [17.1, 17.1, 0]] },
  rug:     { name: 'Big rug', cost: 400, desc: '+5% more shoppers', icon: '🟪', prop: 'rug', at: [[0, -6, 0]] },
  sofa:    { name: 'Comfy sofa', cost: 800, desc: '+15% shopper patience', icon: '🛋️', pic: 'sofa', prop: 'sofa', at: [[17.0, -6, -Math.PI / 2]] },
  neon:    { name: 'Neon sign', cost: 1200, desc: '+10% more shoppers', icon: '💡', pic: 'neon', prop: 'neon', at: [[-17.82, -1.5, Math.PI / 2]], y: 2.35, flat: true },
  arcade:  { name: 'Arcade machine', cost: 1500, desc: '+10% sell prices', icon: '🕹️', pic: 'arcade', prop: 'arcade', at: [[-17.0, -9.8, Math.PI / 2]] },
  vending: { name: 'Vending machine', cost: 2000, desc: 'Earns $2 every second', icon: '🥤', pic: 'vending', prop: 'vending', at: [[17.0, 3.0, -Math.PI / 2]] },
};
const ADS = [{ name: 'Flyers', cost: 500, desc: '+15% more shoppers' }, { name: 'Radio spot', cost: 1500, desc: '+15% more shoppers' }, { name: 'TV advert', cost: 4000, desc: '+15% more shoppers' }];
const GYM = { speed: [1500, 5000, 12000], carry: [2000, 6000, 15000] };
const STORAGE_CAP = 45, BASE_SPEED = 4.6, RUSH_LEN = 45, HOLD_TIME = 2;

// ============================================================ STATE
function defaultState() {
  return {
    v: 6, cash: 50, gems: 0, served: 0, totalEarned: 0,
    unlocked: { headphones: 1, checkout1: 1 }, paid: {},
    storage: { headphones: 10 }, stands: {}, piles: {},
    upg: { cap: 0, speed: 0, stand: 0, checkout: 0, price: 0, staffSpd: 0, staffCap: 0 },
    perks: { income: 0, skill: 0, offline: 0 }, staff: {}, decor: {}, ads: 0, billboard: 0, espresso: 0,
    gymSpeed: 0, gymCarry: 0, savings: 0, collected: 0, boughtGoods: 0, openedManager: 0,
    rushCount: 0, threeStar: 0, tut: 0, incomeRate: 0, savedAt: 0, rushTimer: 150, complete: 0, seenTown: 0,
    settings: { music: 1, sfx: 1, zoom: 1 }, freeUpgAt: -999,
  };
}
let S = defaultState();
const upgVal = (k) => UPG[k].val(S.upg[k]);
const upgCost = (k) => Math.round(UPG[k].base * Math.pow(UPG[k].mult, S.upg[k]));
const isUnlocked = (id) => !!S.unlocked[id];
const unlockedKinds = () => KINDS.filter((k) => isUnlocked(k));
const carryCap = () => upgVal('cap') + 3 * S.gymCarry;
const patience = () => 1 + (S.decor.plants ? 0.1 : 0) + (S.decor.sofa ? 0.15 : 0) + (S.staff.greeter ? 0.1 : 0);
const spawnMult = () => 1 + (S.decor.rug ? 0.05 : 0) + (S.decor.neon ? 0.1 : 0) + 0.15 * S.ads + (isUnlocked('wing') ? 0.25 : 0) + (S.staff.promoter ? 0.15 : 0);
const sellPrice = (k) => GOODS[k].sell * upgVal('price') * (1 + 0.1 * S.perks.income) * (S.decor.arcade ? 1.1 : 1) * (S.staff.accountant ? 1.1 : 1);
let boostT = 0;
const speedBoost = () => (boostT > 0 ? 1.4 : 1);
const TEST_BUILD = typeof window !== 'undefined' && !!window.__TEST_BUILD;
let testMoney = TEST_BUILD;
const TEST_CASH = 99999999;

// ============================================================ RUNTIME
let renderer, scene, camera, root, sun;
let paused = false, rafId = 0, lastT = 0, sessionT = 0, lastInterstitial = -999, lastGift = 0, idleT = 0;
let dirty = false, saveT = 0, incomeAcc = 0, incomeT = 0, shakeT = 0, pendingAd = false;
const camTarget = new THREE.Vector3(0, 0, 0);
const YAW = Math.PI / 4, PITCH = THREE.MathUtils.degToRad(42), CY = Math.cos(YAW), SY = Math.sin(YAW);
let camDist = 30, rushZoom = 1;
const stands = {}, mats = {}, checkouts = {}, unlockPads = {}, decorObjs = {};
let solids = [], fixtureBoxes = [];
const shoppers = [], staffList = [], cars = [], walkers = [], birds = [], trees = [], officeWorkers = [];
let player, arrow, maxLabel, confetti, balloons = [], door = { l: null, r: null, open: 0, burst: 0 };
let repairGroup, gamingGroup, gamingSpot;
const STATIONS = [
  { x: 29.55, z: -21.55, face: Math.PI, anim: 'SitType', y: 0.2 }, { x: 30.45, z: -21.55, face: Math.PI, anim: 'SitType', y: 0.2 },
  { x: 33.3, z: -22.45, face: Math.PI, anim: 'CarryIdle', y: 0 }, { x: 35.1, z: -22.45, face: Math.PI, anim: 'CarryIdle', y: 0 },
  { x: 32.3, z: -19.0, face: Math.PI / 2, anim: 'Walk', y: 0, vr: true },
];
let wingParts = { open: [], closed: [] }, partitionWall, cartBayGroup, jets = [], ticker, clockHands = [], lights = { phase: 0, t: 0, lamps: [] };
const holds = [];
let activeHold = null, holdT = 0, holdLock = null;
const nav = new Nav(BOUNDS.x0 - 1, BOUNDS.x1 + 1, BOUNDS.z0 - 1, BOUNDS.z1 + 1, 0.5);
const pathQ = [];
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), tmpV = new THREE.Vector3();
const R = { phase: 'calm', t: 0, size: 0, spawned: 0, served: 0, angry: 0, earned: 0, double: false, freeze: 0, skillCd: 0, waiting: [], releaseT: 0, offered: false, crowdSpawned: false };

// ============================================================ CACHES
const pools = {}, geoCache = {};
function poolGeo(key) {
  if (key === 'bill') return M.billGeo();
  if (key === 'cart') return PR.geo('cart', { a: 0xff4fa3 });
  if (key === 'vrhead') return PR.geo('item_vr');
  const [t, k] = key.split(':');
  return t === 'item' ? PR.geo('item_' + k) : PR.geo('pack', { a: GOODS[k].accent });
}
function acquire(key) {
  const p = pools[key] || (pools[key] = []); let m = p.pop();
  if (!m) { m = new THREE.Mesh(geoCache[key] || (geoCache[key] = poolGeo(key)), PR.MAT); m.castShadow = true; m.userData.key = key; }
  m.visible = true; m.scale.setScalar(1); m.rotation.set(0, 0, 0); m.position.set(0, 0, 0); return m;
}
function release(m) { m.visible = false; if (m.parent) m.parent.remove(m); (pools[m.userData.key] || (pools[m.userData.key] = [])).push(m); }
const spriteMats = {};
function spriteMat(key, make) { if (!spriteMats[key]) spriteMats[key] = new THREE.SpriteMaterial({ map: make(), depthTest: false }); return spriteMats[key]; }
const badgeMat = (k, a, n, mood) => spriteMat(`b_${k}_${a}_${n}_${mood}`, () => TX.badgeTexture(k, a, n, mood));
const faceMat = (mood) => spriteMat('f_' + mood, () => TX.faceTexture(mood));
function flatPlane(w, d, map, x, y, z, opts = {}) {
  const mat = new THREE.MeshLambertMaterial({ map, transparent: !!opts.transparent, depthWrite: !opts.transparent, color: opts.color ?? 0xffffff });
  if (opts.lift) { mat.emissive = new THREE.Color(opts.lift); mat.emissiveMap = map; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; if (opts.transparent) m.renderOrder = 1; root.add(m); return m;
}
function surf(kind, w, d, tile, x, y, z, lift) { const t = TX.surfaceTexture(kind); t.repeat.set(w / tile, d / tile); return flatPlane(w, d, t, x, y, z, { lift }); }
function tiled(kind, w, d, tile, x, y, z, lift) { const t = TX.floorTexture(kind); t.repeat.set(w / tile, d / tile); return flatPlane(w, d, t, x, y, z, { lift }); }
function place(name, x, z, ry = 0, keys, y = 0, parent = root) { const m = PR.mesh(name, keys); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
// static props never move or hide: they are merged into one mesh after the world is built
const staticList = [];
function sp(name, x, z, ry = 0, keys, y = 0) { const m = place(name, x, z, ry, keys, y); staticList.push(m); return m; }
function bakeStatic() {
  root.updateMatrixWorld(true);
  const geos = staticList.map((m) => { const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()); g.applyMatrix4(m.matrixWorld); return g; });
  for (const m of staticList) m.parent.remove(m);
  // split into a few chunks so frustum culling still helps
  const chunks = {};
  geos.forEach((g, i) => { const p = staticList[i].position, key = Math.floor((p.x + 60) / 30) + '_' + Math.floor((p.z + 40) / 30); (chunks[key] || (chunks[key] = [])).push(g); });
  for (const key in chunks) { const mg = mergeGeometries(chunks[key], false); mg.computeBoundingSphere(); const mesh = new THREE.Mesh(mg, PR.MAT); mesh.castShadow = true; mesh.receiveShadow = true; root.add(mesh); }
}
let treeInst = null;
function wallPlane(map, w, h, x, y, z, ry) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; root.add(m); return m; }
const floaters = [];
function floatIcon(n, x, y, z, size = 1.1) {
  if (!hasIcon(n)) return null;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.iconTexture(n), depthTest: false }));
  sp.scale.set(size, size, 1); sp.position.set(x, y, z); sp.renderOrder = 6; sp.userData.y = y; sp.userData.ph = Math.random() * 6; root.add(sp); floaters.push(sp); return sp;
}
function label(text, x, y, z, w = 2.2, color = '#ffffff', stroke = '#2c3e75') {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.labelTexture(text, color, stroke), depthTest: false }));
  sp.scale.set(w, w * 0.375, 1); sp.position.set(x, y, z); sp.renderOrder = 5; root.add(sp); return sp;
}

// ============================================================ WORLD
const staticSolids = [];
const sRect = (x0, x1, z0, z1) => staticSolids.push({ x0, x1, z0, z1 });
const wallR = (x0, x1, z0, z1) => ({ x0, x1, z0, z1 });

function buildWorld() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x86c962);
  root = new THREE.Group(); scene.add(root);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xbfc8dc, 1.7));
  sun = new THREE.DirectionalLight(0xfff6ea, 1.35);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target);

  // ---------- ground, roads, sidewalks, park, parking
  surf('grass', 240, 240, 6, 0, -0.03, 8, 0x1a2a10);
  tiled('paving', 140, 4.5, 2.25, 0, -0.012, 20.25, 0x2a2a28);
  surf('asphalt', 220, 8, 4, 0, -0.014, 26.5, 0x10121a);
  tiled('paving', 140, 4.0, 2.25, 0, -0.012, 32.5, 0x2a2a28);
  const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
  const plain = (w, d, c, x, z, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lam(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; root.add(m); return m; };
  for (let x = -100; x < 100; x += 5) if (Math.abs(x) > 4) plain(2.2, 0.22, 0xf2f2f2, x, 26.5, -0.008);
  plain(220, 0.3, 0xd5d2ca, 0, 22.55, -0.009); plain(220, 0.3, 0xd5d2ca, 0, 30.45, -0.009);
  const cw = TX.crosswalkTexture(); const crossing = new THREE.Mesh(new THREE.PlaneGeometry(5, 8), new THREE.MeshBasicMaterial({ map: cw, transparent: true, depthWrite: false })); crossing.rotation.x = -Math.PI / 2; crossing.position.set(0, -0.005, 26.5); root.add(crossing);
  for (const lz of [23.0, 30.0]) plain(0.25, 3.8, 0xffffff, lz < 26 ? -3.2 : 3.2, lz < 26 ? 24.5 : 28.5, -0.007);
  // park west of the store
  tiled('paving', 2.6, 17, 2.25, -32, -0.011, 9.5, 0x2a2a28);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(5, 40), new THREE.MeshLambertMaterial({ map: (() => { const t = TX.floorTexture('paving'); t.repeat.set(4, 4); return t; })() })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(-32, -0.01, 2); plaza.receiveShadow = true; root.add(plaza);
  // parking east of the store
  surf('asphalt', 9, 36, 4, 42, -0.011, -4, 0x10121a);
  for (let z = -20; z <= 14; z += 3.4) plain(3.6, 0.12, 0xffffff, 41.5, z, -0.006);

  // ---------- store floors
  surf('terrazzo', 36, 33, 4, 0, 0.001, 1.5, 0x30343a);
  surf('concrete', 24, 9, 4, -6, 0.002, -19.5, 0x22252a);
  tiled('office', 12, 9, 2, 12, 0.002, -19.5, 0x22180e);
  root.add(M.mesh(M.merge([M.RS(0xffcf3a, -6, 0.04, -15.0, 24, 0.08, 0.18)]), false, true));
  for (let i = 0; i < 12; i++) root.add(M.mesh(M.merge([M.B(0x23232b, -17.5 + i * 2, 0.085, -15.0, 0.5, 0.01, 0.19)]), false));
  // east wing: construction concrete until bought, tiled after
  const wingFloor = surf('wing', 18, 33, 4, 27, 0.001, 1.5, 0x30343a); wingParts.open.push(wingFloor);
  const wingBuild = surf('construction', 18, 33, 4, 27, 0.0015, 1.5, 0x22252a); wingParts.closed.push(wingBuild);
  surf('concrete', 18, 9, 4, 27, 0.002, -19.5, 0x22252a);

  // ---------- walls (tall far walls with wallpaper, low near walls)
  const WALL = 0xf2efff, CAP = 0x4b3f8f, WAIN = 0x3d3487, TRIM = 0xffcf3a;
  const tall = [
    M.B(WALL, -18.15, 1.7, -3, 0.3, 3.4, 42.6), M.B(CAP, -18.25, 3.55, -3, 0.75, 0.32, 43.1),
    M.B(WAIN, -17.99, 0.38, -3, 0.02, 0.76, 42.4), M.B(TRIM, -17.98, 0.78, -3, 0.03, 0.06, 42.4),
    M.B(WALL, 9, 1.7, -24.15, 54.6, 3.4, 0.3), M.B(CAP, 9, 3.55, -24.25, 55.1, 0.32, 0.75),
    M.B(WAIN, 9, 0.38, -23.99, 54.4, 0.76, 0.02), M.B(TRIM, 9, 0.78, -23.98, 54.4, 0.06, 0.03),
  ];
  root.add(M.mesh(M.merge(tall), true, true));
  const wp = TX.surfaceTexture('wallpaper'); wp.repeat.set(42 / 3, 1);
  wallPlane(wp, 42.3, 2.6, -17.985, 2.1, -3, Math.PI / 2);
  const wp2 = TX.surfaceTexture('wallpaper'); wp2.repeat.set(54 / 3, 1);
  wallPlane(wp2, 54.3, 2.6, 9, 2.1, -23.985, 0);
  const low = (x, z, w, d, h = 1.0) => [M.B(WALL, x, h / 2, z, w, h, d), M.B(CAP, x, h + 0.07, z, w + 0.25, 0.14, d + 0.25)];
  root.add(M.mesh(M.merge([
    ...low(-10.25, 18.15, 15.5, 0.3), ...low(19.25, 18.15, 33.5, 0.3), ...low(36.15, -3, 0.3, 42.6),
    ...low(18.15, -19.5, 0.3, 9), // HR side wall
    ...low(6, -19.5, 0.24, 9, 1.2), ...low(12, -19.5, 0.24, 9, 1.2),
    ...low(7.1, -15, 2.2, 0.24, 1.2), ...low(12, -15, 4.4, 0.24, 1.2), ...low(16.9, -15, 2.2, 0.24, 1.2),
    M.B(0xe8332a, -2.6, 1.3, 18.15, 0.36, 2.6, 0.5), M.B(0xe8332a, 2.6, 1.3, 18.15, 0.36, 2.6, 0.5), M.B(0xe8332a, 0, 2.7, 18.15, 5.6, 0.3, 0.5),
  ]), true, true));
  partitionWall = M.mesh(M.merge(low(18.15, 1.5, 0.3, 33)), true, true); root.add(partitionWall);
  root.add(M.mesh(M.merge([M.B(CAP, 9, 3.6, -25.6, 56, 0.2, 2.4), M.B(CAP, -19.6, 3.6, -3, 2.4, 0.2, 44)]), false));
  // static wall colliders
  sRect(-18.3, -18.0, -24.3, 18.3); sRect(-18.3, 36.3, -24.3, -24.0); sRect(36.0, 36.3, -24.3, 18.3);
  sRect(-18.3, -2.45, 18.0, 18.3); sRect(2.45, 36.3, 18.0, 18.3);
  sRect(18.0, 18.3, -24, -15); sRect(5.88, 6.12, -24, -15); sRect(11.88, 12.12, -24, -15);
  sRect(6, 8.2, -15.12, -14.88); sRect(9.8, 14.2, -15.12, -14.88); sRect(15.8, 18, -15.12, -14.88);

  // ---------- entrance: sliding doors, marquee sign, balloons
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.06), M.MAT_GLASS); d.position.set(s * 1.2, 1.2, 18.15); root.add(d); door[s < 0 ? 'l' : 'r'] = d; }
  const mq = place('marquee', 0, 18.3, 0, undefined, 3.5); mq.scale.setScalar(0.62); staticList.push(mq);
  const signTex = TX.storeSignTexture(STORE_NAME, 'BLACK FRIDAY DEALS');
  const signPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.4 * 0.62, 1.55 * 0.62), new THREE.MeshBasicMaterial({ map: signTex }));
  signPlane.position.set(0, 3.5, 18.43); root.add(signPlane);
  const bal = (col) => M.merge([M.S(col, 0, 3.0, 0, 0.3, 1, 1.2, 1), M.Co(col, 0, 2.62, 0, 0.06, 0.1, Math.PI), M.Cy(0xffffff, 0, 1.4, 0, 0.008, 2.4)]);
  [[-3.2, 18.6, 0xe8332a], [-3.6, 19.0, 0xffcf3a], [3.2, 18.6, 0x2f7fe0], [3.6, 19.0, 0xff8fb0], [-3.4, 18.4, 0x7a4cff], [3.4, 18.4, 0x2ee6d6]].forEach(([x, z, c], i) => { const b = M.mesh(bal(c), false); b.position.set(x, 0, z); b.userData.ph = i * 1.3; root.add(b); balloons.push(b); });

  // ---------- wall decoration
  ticker = TX.tickerTexture();
  const posters = [
    TX.posterTexture('VR WEEK', 'try it in store', ['#ff4fa3', '#7a4cff'], '#fff', 'vr'),
    TX.posterTexture('-70%', 'BLACK FRIDAY', ['#ffcf3a', '#ff8a2e'], '#2c1a00'),
    TX.posterTexture('NEW!', 'smart watches', ['#2ee6d6', '#2f7fe0'], '#fff', 'watch'),
    TX.posterTexture('STAR STAFF', 'of the month', ['#5fc85a', '#2f8f6e'], '#fff', 'headphones'),
  ];
  const posterOn = (tex, x, y, z, ry) => { const f = place('frame', x, z, ry, undefined, y); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.28), new THREE.MeshBasicMaterial({ map: tex })); p.position.set(x + Math.sin(ry) * 0.045, y, z + Math.cos(ry) * 0.045); p.rotation.y = ry; root.add(p); return f; };
  const tvOn = (x, y, z, ry) => { sp('wall_tv', x, z, ry, undefined, y); const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.02), new THREE.MeshBasicMaterial({ map: ticker.tex })); sc.position.set(x + Math.sin(ry) * 0.055, y, z + Math.cos(ry) * 0.055); sc.rotation.y = ry; root.add(sc); return sc; };
  const LW = -17.84, RY = Math.PI / 2;
  staticList.push(posterOn(posters[1], LW, 1.95, -12, RY)); tvOn(LW, 2.05, -6.6, RY); staticList.push(posterOn(posters[0], LW, 1.95, 3.5, RY)); tvOn(LW, 2.05, 8.5, RY);
  sp('wall_shelf', LW + 0.18, 13.6, RY, undefined, 1.5);
  const clockAt = (x, y, z, ry) => {
    sp('clock', x, z, ry, { a: 0x4b3f8f }, y);
    const g = new THREE.Group(); g.position.set(x + Math.sin(ry) * 0.06, y, z + Math.cos(ry) * 0.06); g.rotation.y = ry; root.add(g);
    const mk = (len, w) => { const h = new THREE.Group(); const m = M.mesh(M.merge([M.B(0x23232b, 0, len / 2, 0, w, len, 0.02)]), false); h.add(m); g.add(h); return h; };
    clockHands.push({ h: mk(0.16, 0.035), m: mk(0.24, 0.022) });
  };
  clockAt(LW, 2.75, 13.6, RY); clockAt(3.0, 2.55, -23.84, 0); clockAt(15, 2.55, -23.84, 0);
  staticList.push(posterOn(posters[3], 9, 1.95, -23.84, 0));
  const salePlane = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.0), new THREE.MeshBasicMaterial({ map: TX.bannerTexture('BLACK FRIDAY SALE', '#4b3f8f', '#ffcf3a'), transparent: true }));
  salePlane.position.set(-7, 2.75, -23.83); root.add(salePlane);
  // east wing walls get their own decoration once open
  const wTv1 = tvOn(24, 2.05, -23.84, 0), wTv2 = tvOn(30, 2.05, -23.84, 0);
  void wTv1; void wTv2;
  wingParts.open.push(posterOn(posters[2], 26.2, 1.95, -23.84, 0));

  // ---------- storage
  sp('shutter', -17.9, -19.6, 0);
  for (const k of KINDS) buildMat(k);
  const gg = flatPlane(GET_GOODS.w, GET_GOODS.d, TX.getGoodsTexture(), GET_GOODS.x, 0.015, GET_GOODS.z, { transparent: true });
  floatIcon('truck', GET_GOODS.x, 1.9, GET_GOODS.z, 1.2);
  holds.push({ id: 'goods', x: GET_GOODS.x, z: GET_GOODS.z, w: GET_GOODS.w, d: GET_GOODS.d, text: 'GET GOODS', mesh: gg, act: () => openShop('goods') });
  sp('recycle_bin', RECYCLE.binX, RECYCLE.binZ, 0); sRect(RECYCLE.binX - 0.5, RECYCLE.binX + 0.5, RECYCLE.binZ - 0.4, RECYCLE.binZ + 0.4);
  const rp = flatPlane(RECYCLE.w, RECYCLE.d, TX.recycleTexture(), RECYCLE.x, 0.016, RECYCLE.z, { transparent: true });
  RECYCLE.mesh = rp;
  if (!floatIcon('recycle', RECYCLE.binX, 2.0, RECYCLE.binZ, 1.0)) label('RECYCLE', RECYCLE.binX, 1.8, RECYCLE.binZ, 1.6, '#ffffff', '#3e9a45');

  // ---------- manager + HR rooms with working staff
  sp('desk', 9, -21.0, Math.PI); sp('chair', 9, -22.1, 0); sp('item_laptop', 8.45, -20.95, Math.PI, undefined, 0.77);
  sp('bookshelf', 6.95, -23.55, 0); sp('cabinet', 11.3, -23.5, 0); sp('plant', 11.3, -15.9, 0);
  sp('desk', 15, -21.0, Math.PI); sp('chair', 15, -22.1, 0); place('file_folder', 15.5, -20.8, 0, undefined, 0.78).rotation.x = -Math.PI / 2;
  sp('cabinet', 16.7, -23.5, 0); sp('cabinet', 17.4, -23.5, 0); sp('whiteboard', 17.85, -19.4, -Math.PI / 2);
  sp('chair', 14.4, -19.4, Math.PI); sp('chair', 15.6, -19.4, Math.PI);
  sp('desk', 11.2, -19.6, -Math.PI / 2); sp('chair', 10.2, -19.6, Math.PI / 2); sp('item_laptop', 11.1, -19.6, -Math.PI / 2, undefined, 0.77); sRect(10.7, 11.7, -20.55, -18.65);
  sRect(8.05, 9.95, -21.5, -20.5); sRect(14.05, 15.95, -21.5, -20.5); sRect(6.2, 7.7, -24, -23.3); sRect(10.9, 11.7, -24, -23.1); sRect(16.3, 17.8, -24, -23.1);
  decorObjs.espresso = place('coffee', 12.8, -23.4, 0); decorObjs.espresso.visible = false;
  label('MANAGER', 9, 2.4, -15.1, 2.6, '#ffffff', '#7a3fd0'); label('HR', 15, 2.4, -15.1, 1.5, '#ffffff', '#3e9a45');
  const padTex = TX.spotTexture('#ffffff');
  const up = flatPlane(1.6, 1.4, padTex, 9, 0.016, -17.4, { transparent: true, color: 0xc9a6ff });
  floatIcon('up', 9, 1.6, -17.4, 0.9); floatIcon('idcard', 15, 1.6, -17.4, 0.9);
  holds.push({ id: 'upgrades', x: 9, z: -17.4, w: 1.6, d: 1.4, text: 'UPGRADES', mesh: up, act: () => openShop('upgrade') });
  const hr = flatPlane(1.6, 1.4, padTex, 15, 0.016, -17.4, { transparent: true, color: 0x9fe39a });
  holds.push({ id: 'hr', x: 15, z: -17.4, w: 1.6, d: 1.4, text: 'HIRE STAFF', mesh: hr, act: openStaff });

  // ---------- back of the East Wing: Repair Center + Gaming Zone
  root.add(M.mesh(M.merge([...low(27, -21.75, 0.24, 4.5, 1.2)]), true, true)); sRect(26.88, 27.12, -24, -19.5);
  wingParts.open.push(label('REPAIR CENTER', 22.5, 2.6, -15.4, 3.2, '#ffffff', '#ff8a2e'), label('GAMING ZONE', 31.5, 2.6, -15.4, 3.2, '#ffffff', '#7a4cff'));
  repairGroup = new THREE.Group(); root.add(repairGroup);
  place('wall_shelf', 19.2, -23.7, 0, undefined, 1.4, repairGroup); place('cabinet', 24.6, -23.5, 0, undefined, 0, repairGroup); place('plant', 18.9, -15.8, 0, undefined, 0, repairGroup);
  for (const [x, k] of [[19.6, 'phone'], [20.2, 'laptop'], [20.8, 'headphones']]) place('item_' + k, x, -23.62, 0, undefined, 1.47, repairGroup);
  gamingGroup = new THREE.Group(); root.add(gamingGroup);
  const neonRug = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 8.4), new THREE.MeshLambertMaterial({ map: (() => { const t = TX.surfaceTexture('wallpaper'); t.repeat.set(3, 3); return t; })(), color: 0xd8c8ff }));
  neonRug.rotation.x = -Math.PI / 2; neonRug.position.set(31.6, 0.006, -19.7); neonRug.receiveShadow = true; gamingGroup.add(neonRug);
  place('sofa', 30, -22.2, Math.PI, { a: 0x7a4cff }, 0, gamingGroup);
  place('item_console', 30, -23.3, 0, undefined, 0.02, gamingGroup);
  place('arcade', 33.3, -23.35, 0, undefined, 0, gamingGroup); place('arcade', 35.1, -23.35, 0, undefined, 0, gamingGroup);
  place('stand_pedestal', 34.4, -19.0, -Math.PI / 2, { a: 0xff4fa3 }, 0, gamingGroup).scale.set(0.6, 0.6, 0.6);
  const vrMat = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshBasicMaterial({ color: 0xff4fa3, transparent: true, opacity: 0.5 })); vrMat.rotation.x = -Math.PI / 2; vrMat.position.set(32.3, 0.012, -19.0); gamingGroup.add(vrMat);
  gamingSpot = makeMoneySpot(34.6, -16.4);

  // ---------- stands, checkouts, unlocks, decor, carts
  for (const k of KINDS) buildStand(k);
  for (const c of CHECKOUTS) buildCheckout(c);
  for (const u of UNLOCKS) buildUnlockPad(u);
  for (const id in DECOR) { const d = DECOR[id]; decorObjs[id] = d.at.map(([x, z, ry]) => { const m = place(d.prop, x, z, ry, undefined, d.y || 0); m.visible = false; return m; }); }
  cartBayGroup = new THREE.Group(); root.add(cartBayGroup);
  place('cart_bay', CART_BAY.x, CART_BAY.z, 0, undefined, 0, cartBayGroup);
  for (let i = 0; i < 3; i++) place('cart', CART_BAY.x, CART_BAY.z - 0.9 + i * 0.75, Math.PI, { a: 0xff4fa3 }, 0.02 + i * 0.02, cartBayGroup);
  // east wing construction zone (until bought)
  for (let z = -12; z <= 14; z += 2.2) wingParts.closed.push(place('barrier', 19.2, z, Math.PI / 2));
  for (const [x, z] of [[22, -4], [26, 4], [31, -9], [29, 10], [24, 12], [33, 0]]) wingParts.closed.push(place('cone', x, z, rand(0, 3)));
  const soon = label('COMING SOON', 27, 2.6, 0, 4, '#ffcf3a', '#4b3f8f'); wingParts.closed.push(soon);
  const soon2 = label('EAST WING', 27, 3.6, 0, 3.2, '#ffffff', '#4b3f8f'); wingParts.closed.push(soon2);

  // ---------- town across the street
  for (const t of TOWN) {
    const bld = place(t.b === 1 ? 'shop_building' : 'shop_building2', t.x, SHOP_Z, Math.PI, { a: t.wall, b: t.roof });
    bld.material = PR.MAT.clone(); bld.material.transparent = true; t.bld = bld; t.fade = 1;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.68), new THREE.MeshBasicMaterial({ map: TX.bannerTexture(t.sign, '#ffffff', '#2c3e75'), transparent: true }));
    sign.position.set(t.x, t.b === 1 ? 3.95 : 3.1, SHOP_Z - 4.16); sign.rotation.y = Math.PI; root.add(sign); t.sign = sign;
    sRect(t.x - 5.1, t.x + 5.1, SHOP_Z - 4.1, SHOP_Z + 4.1);
    const pad = flatPlane(1.8, 1.4, padTex, t.x - 2.6, 0.012, SHOP_Z - 5.2, { transparent: true, color: 0xffe08a });
    floatIcon(TOWN_ICON[t.id], t.x - 2.6, 2.0, SHOP_Z - 5.2, 1.3);
    holds.push({ id: t.id, x: t.x - 2.6, z: SHOP_Z - 5.2, w: 1.8, d: 1.4, text: t.title.toUpperCase(), mesh: pad, act: () => openTown(t) });
  }
  sp('umbrella_table', 11.2, 32.6, 0, { a: 0xe8332a }); sRect(10.5, 11.9, 31.9, 33.3);
  // traffic lights
  for (const [x, z, ry] of [[-3.9, 22.0, 0], [3.9, 31.0, Math.PI]]) {
    sp('traffic_light', x, z, ry); sRect(x - 0.15, x + 0.15, z - 0.15, z + 0.15);
    const bulbs = [0xe8332a, 0xffcf3a, 0x5fc85a].map((c, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, 3.27 - i * 0.27, z + (ry ? -0.25 : 0.25)); m.rotation.y = ry; root.add(m); return m; });
    lights.lamps.push(bulbs);
  }
  // street dressing
  for (let x = -44; x <= 44; x += 11) if (Math.abs(x) > 4) { sp('lamp', x, 22.0, 0); sp('lamp', x + 5, 31.0, 0); }
  for (const x of [-9, 9, -30, 30]) sp('bench', x, 21.8, Math.PI);
  for (const x of [-15, 15]) sp('hydrant', x, 21.9, 0);
  for (const x of [-6, 6, -40, 40]) { sp('bin', x, 21.8, 0); }
  // park: fountain, benches, trees
  sp('fountain', -32, 2, 0); sRect(-34.3, -29.7, -0.3, 4.3);
  for (let i = 0; i < 3; i++) { const j = new THREE.Mesh(PR.geo('water_jet'), new THREE.MeshLambertMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.65, vertexColors: false })); j.position.set(-32, i === 0 ? 2.2 : 0.55, 2); j.scale.set(i === 0 ? 0.35 : 0.6, 1, i === 0 ? 0.35 : 0.6); j.userData.base = i === 0 ? 0.9 : 0.5; j.userData.ph = i; if (i === 2) { j.position.y = 1.55; j.scale.set(0.5, 1, 0.5); } root.add(j); jets.push(j); }
  for (const [x, z, ry] of [[-32, -4.2, 0], [-32, 8.2, Math.PI], [-38.2, 2, Math.PI / 2], [-25.8, 2, -Math.PI / 2]]) sp('bench', x, z, ry);
  const treeSpots = [[-24, -10], [-24, -20], [-40, -18], [-44, -6], [-40, 12], [-24, 12], [-44, 4], [-38, -10], [-28, -24], [-36, -24], [-44, 16],
    [-10, -27], [0, -27.5], [10, -27], [22, -27], [32, -27.5], [44, -25], [45, 18], [-46, 25], [46, 25]];
  for (let x = -46; x <= 46; x += 6) treeSpots.push([x + rand(-1, 1), 44 + rand(0, 3)]);
  treeInst = new THREE.InstancedMesh(PR.geo('tree'), PR.MAT, treeSpots.length); treeInst.castShadow = true; treeInst.receiveShadow = true; treeInst.frustumCulled = false; root.add(treeInst);
  for (const [x, z] of treeSpots) { trees.push({ x, z, ry: rand(0, 6), s: rand(0.95, 1.35), ph: rand(0, 6) }); if (z < 42) sRect(x - 0.3, x + 0.3, z - 0.3, z + 0.3); }
  for (const x of [-26, -38]) sp('plant', x, 16.5, 0);
  // parking lot cars
  const carCols = [0xe8332a, 0x2f7fe0, 0xffcf3a, 0xf4f4f4, 0x5fc85a, 0x8a5be0, 0xff8a2e];
  for (let i = 0; i < 7; i++) { if (i === 3) continue; const z = -18.3 + i * 3.4 + 1.7; sp('car', 43.5, z, Math.PI / 2, { a: carCols[i] }); sRect(41.7, 45.3, z - 0.9, z + 0.9); }
  // moving traffic
  for (let i = 0; i < 8; i++) {
    const lane = LANES[i % 2], c = place('car', -60 + i * 16, lane.z, lane.dir > 0 ? Math.PI / 2 : -Math.PI / 2, { a: carCols[i % carCols.length] });
    cars.push({ m: c, lane, x: -60 + i * 16, v: 6, honk: 0 });
  }
  // birds
  const bodyG = PR.geo('bird'), wingG = PR.geo('wing');
  const mkBird = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(bodyG, PR.MAT)); const wl = new THREE.Mesh(wingG, PR.MAT), wr = new THREE.Mesh(wingG, PR.MAT); wr.scale.x = -1; g.add(wl, wr); g.userData.w = [wl, wr]; g.scale.setScalar(1.3); root.add(g); return g; };
  for (let i = 0; i < 7; i++) birds.push({ g: mkBird(), mode: 'flock', ph: i * 0.9, r: 10 + i * 0.6, h: 9 + (i % 3) });
  for (let i = 0; i < 6; i++) { const b = { g: mkBird(), mode: 'ground', ph: rand(0, 6), home: V(-32 + rand(-4.5, 4.5), 2 + rand(-4.5, 4.5)) }; if (Math.hypot(b.home.x + 32, b.home.z - 2) < 2.6) b.home.z += 4; birds.push(b); }

  arrow = M.mesh(M.arrowGeo(), false); arrow.visible = false; root.add(arrow);
  maxLabel = label('MAX!', 0, 2.8, 0, 1.2); maxLabel.visible = false;
  confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 160);
  confetti.setColorAt(0, new THREE.Color(1, 1, 1)); confetti.count = 0; confetti.frustumCulled = false; confetti.userData.parts = []; root.add(confetti);
  buildOfficeWorkers();
  buildPlayer();
  bakeStatic();
}

function buildMat(k) {
  const [x, z] = MAT_POS[k];
  const open = flatPlane(2.2, 1.9, TX.matTexture(false, k), x, 0.01, z, { transparent: true });
  const locked = flatPlane(2.2, 1.9, TX.matTexture(true, k), x, 0.011, z, { transparent: true });
  const pal = place('pallet', x, z, 0);
  if (z < -20) { const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.88), new THREE.MeshLambertMaterial({ map: TX.wallSignTexture(k) })); sign.position.set(x, 1.55, -23.83); root.add(sign); }
  const slots = [];
  for (let l = 0; l < 3; l++) for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) slots.push(new THREE.Vector3(x - 0.6 + i * 0.4, 0.14 + l * 0.225, z - 0.32 + j * 0.32));
  const inst = new THREE.InstancedMesh(PR.geo('pack', { a: GOODS[k].accent }), PR.MAT, slots.length);
  slots.forEach((p, i) => { _m4.makeScale(0.94, 0.94, 0.94); _m4.setPosition(p); inst.setMatrixAt(i, _m4); });
  inst.count = 0; inst.castShadow = false; inst.receiveShadow = false; inst.frustumCulled = false; root.add(inst);
  mats[k] = { k, x, z, open, locked, pal, inst, slots };
}
function refreshMat(k) {
  const m = mats[k], on = isUnlocked(k), vis = !GOODS[k].wing || isUnlocked('wing');
  m.open.visible = on; m.locked.visible = !on && vis; m.pal.visible = on;
  m.inst.count = on ? Math.min(m.slots.length, S.storage[k] || 0) : 0; m.inst.instanceMatrix.needsUpdate = true;
}
const matFront = (k) => V(MAT_POS[k][0], MAT_POS[k][1] + 1.25);

const STAND_SLOTS = {
  table: () => { const s = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) s.push([-0.84 + i * 0.56, 0.82, -0.36 + j * 0.36]); return s; },
  glass: () => { const s = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) s.push([-1.0 + i * 0.4, 0.95, -0.18 + j * 0.36]); return s; },
  shelf: () => { const s = []; for (const y of [0.145, 0.645, 1.145]) for (let i = 0; i < 4; i++) s.push([-0.84 + i * 0.56, y, -0.02]); return s; },
  tvwall: () => { const s = []; for (let i = 0; i < 4; i++) s.push([-0.99 + i * 0.66, 0.5, -0.02]); for (const y of [0.95, 1.65]) for (let i = 0; i < 4; i++) s.push([-0.99 + i * 0.66, y, -0.25]); return s; },
  pedestal: () => { const s = []; for (let i = 0; i < 12; i++) { const side = i % 2 ? 0.75 : -0.75, k = Math.floor(i / 2); s.push(k === 0 ? [side, 0.94, 0] : [side + Math.cos(k * 1.2566) * 0.24, 0.94, Math.sin(k * 1.2566) * 0.24]); } return s; },
};
function buildStand(k) {
  const [x, z] = STAND_POS[k], type = GOODS[k].stand;
  const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
  g.add(PR.mesh('stand_' + type, { a: STAND_ACCENT[type] }));
  const topper = { table: [1.05, 1.5, 0], glass: [1.05, 1.68, 0], shelf: [0, 2.0, -0.18], tvwall: [0, 2.5, -0.26], pedestal: [0, 1.05, 0] }[type];
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), new THREE.MeshBasicMaterial({ map: TX.discTexture(k) }));
  disc.position.set(topper[0], topper[1], topper[2] + 0.06); g.add(disc);
  const slots = STAND_SLOTS[type]().map((p) => new THREE.Vector3(...p));
  const inst = new THREE.InstancedMesh(PR.geo('item_' + k), PR.MAT, slots.length);
  const sc = GOODS[k].scale;
  slots.forEach((p, i) => { _m4.makeRotationY(((i * 2.3) % 0.3) - 0.15); _m4.scale(_s.set(sc, sc, sc)); _m4.setPosition(p); inst.setMatrixAt(i, _m4); });
  _s.set(1, 1, 1);
  inst.count = 0; inst.castShadow = true; inst.frustumCulled = false; g.add(inst);
  const hw = type === 'tvwall' ? 1.4 : 1.25, hd = type === 'glass' ? 0.5 : type === 'shelf' ? 0.35 : type === 'tvwall' ? 0.42 : type === 'pedestal' ? 0.5 : 0.68;
  stands[k] = { k, x, z, group: g, inst, slots, stock: 0, spots: [V(x - 0.7, z + hd + 0.75), V(x + 0.7, z + hd + 0.75), V(x + hw + 0.7, z + 0.2), V(x - hw - 0.7, z + 0.2)], box: { x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd } };
}
const standCap = () => upgVal('stand');
function setStand(st, n) { st.stock = clamp(n, 0, standCap()); st.inst.count = Math.min(st.stock, st.slots.length); st.inst.instanceMatrix.needsUpdate = true; }

function buildCheckout(def) {
  const g = new THREE.Group(); g.position.set(def.x, 0, def.z); root.add(g);
  g.add(PR.mesh('counter', { a: def.repair ? 0xff8a2e : 0x7a4cff }));
  const money = { x: def.x + def.side * 3.6, z: def.z };
  const area = flatPlane(2.0, 2.0, TX.moneyAreaTexture(), money.x, 0.014, money.z, { transparent: true });
  const spot = flatPlane(1.1, 1.1, TX.spotTexture('#ffffff'), def.x, 0.015, def.z - 1.25, { transparent: true });
  const pile = new THREE.InstancedMesh(M.billGeo(), M.MAT, 240);
  for (let i = 0; i < 240; i++) { const col = i % 3, row = Math.floor(i / 3) % 4, lay = Math.floor(i / 12); _m4.makeRotationY(((lay * 0.37) % 0.1) - 0.05); _m4.setPosition(money.x - 0.46 + col * 0.46, 0.02 + lay * 0.075, money.z - 0.45 + row * 0.3); pile.setMatrixAt(i, _m4); }
  pile.count = 0; pile.castShadow = true; pile.frustumCulled = false; root.add(pile);
  checkouts[def.id] = { id: def.id, def, group: g, area, spot, pile, pileVal: 0, queue: [], timer: 0, cashier: null, manned: false,
    cashierPos: V(def.x, def.z - 1.25), paySpot: V(def.x, def.z + 1.25), money, box: { x0: def.x - 1.5, x1: def.x + 1.5, z0: def.z - 0.5, z1: def.z + 0.5 } };
}
function makeMoneySpot(x, z) {
  const area = flatPlane(2.0, 2.0, TX.moneyAreaTexture(), x, 0.014, z, { transparent: true });
  const pile = new THREE.InstancedMesh(M.billGeo(), M.MAT, 240);
  for (let i = 0; i < 240; i++) { const col = i % 3, row = Math.floor(i / 3) % 4, lay = Math.floor(i / 12); _m4.makeRotationY(((lay * 0.37) % 0.1) - 0.05); _m4.setPosition(x - 0.46 + col * 0.46, 0.02 + lay * 0.075, z - 0.45 + row * 0.3); pile.setMatrixAt(i, _m4); }
  pile.count = 0; pile.castShadow = true; pile.frustumCulled = false; root.add(pile);
  return { id: 'spot', money: { x, z }, pile, area, pileVal: 0 };
}
const moneySpots = () => (isUnlocked('gaming') ? [...openCheckouts(), gamingSpot] : openCheckouts());
function queueSlot(c, i) {
  const d = c.def;
  if (i === 0) return c.paySpot;
  if (i <= 5) return V(d.x, d.z + 1.25 + 0.85 * i);
  const o = i - 6;
  return V(d.x - d.side * (1.0 + 0.85 * Math.floor(o / 5)), d.z + 5.5 - 0.85 * (o % 5));
}
function updatePile(c) { c.pile.count = Math.min(240, Math.ceil(c.pileVal / 5)); c.pile.instanceMatrix.needsUpdate = true; }

function buildUnlockPad(u) {
  const x = u.x ?? STAND_POS[u.id][0], z = u.z ?? STAND_POS[u.id][1], sz = u.big ? 2.2 : 1.6;
  const g = new THREE.Group(); root.add(g);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), new THREE.MeshBasicMaterial({ map: TX.dashedPadTexture(), transparent: true, depthWrite: false, color: u.big ? 0xffe08a : 0xffffff }));
  plate.rotation.x = -Math.PI / 2; plate.position.set(x, 0.03, z); plate.renderOrder = 1; g.add(plate);
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(sz * 0.9, sz * 0.9), new THREE.MeshBasicMaterial({ color: 0x5fc85a, transparent: true, opacity: 0.6, depthWrite: false }));
  fill.rotation.x = -Math.PI / 2; fill.position.set(x, 0.028, z); fill.scale.set(1, 0.001, 1); fill.renderOrder = 1; g.add(fill);
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.signTexture(u.big ? 'EXPAND: ' + u.label : u.label, '$' + UI.fmt(u.cost)), depthTest: false }));
  sign.scale.set(u.big ? 2.8 : 2.1, u.big ? 1.4 : 1.05, 1); sign.position.set(x, u.big ? 2.0 : 1.7, z); sign.renderOrder = 5; g.add(sign);
  g.visible = false;
  unlockPads[u.id] = { u, x, z, sz, group: g, fill };
}

function buildPlayer() {
  const inst = CH.makePlayer(); const g = inst.root;
  const stack = new THREE.Group(); stack.position.set(0, 0.62, 0.38); g.add(stack);
  g.scale.setScalar(1.2); root.add(g);
  player = { inst, group: g, stackGroup: stack, pos: V(0, -12), vel: new THREE.Vector3(), face: Math.PI, stack: [], stackMeshes: [], padT: 0, shout: 0, recT: 0 };
}
function seatWorker(role, x, z, ry, anim, y) { const inst = CH.makeStaff(role); const m = inst.root; m.scale.setScalar(1.1); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); inst.play(anim, 0); officeWorkers.push(inst); return m; }
function buildOfficeWorkers() {
  const mk = (role, x, z, ry, anim, y) => { const inst = CH.makeStaff(role); const m = inst.root; m.scale.setScalar(1.1); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); inst.play(anim, 0); officeWorkers.push(inst); return m; };
  mk('manager', 9, -21.9, 0, 'SitType', 0.14);                            // types on the laptop
  const reader = mk('cashier', 15, -21.9, 0, 'SitRead', 0.14);           // reads files at the HR desk
  const f = PR.mesh('file_folder'); f.position.set(0, 0.72, 0.3); f.rotation.x = -0.9; reader.add(f);
  const browser = mk('stocker', 17.0, -22.6, Math.PI, 'CarryIdle', 0);   // browses the filing cabinets
  const f2 = PR.mesh('file_folder'); f2.position.set(0, 0.68, 0.36); f2.rotation.x = -0.4; browser.add(f2);
}

// ============================================================ COLLISION + NAVIGATION
function rebuildWorldCollision() {
  solids = staticSolids.slice();
  if (!isUnlocked('wing')) solids.push(wallR(18.0, 18.3, -15, 18.3));
  fixtureBoxes = [];
  for (const k of KINDS) if (isUnlocked(k)) fixtureBoxes.push(stands[k].box);
  for (const c of openCheckouts()) fixtureBoxes.push(c.box);
  for (const id in DECOR) if (S.decor[id] && !DECOR[id].flat && id !== 'rug') for (const [x, z] of DECOR[id].at) fixtureBoxes.push({ x0: x - 0.55, x1: x + 0.55, z0: z - (id === 'sofa' ? 1.0 : 0.55), z1: z + (id === 'sofa' ? 1.0 : 0.55) });
  if (isUnlocked('carts')) fixtureBoxes.push({ x0: CART_BAY.x - 0.9, x1: CART_BAY.x + 0.9, z0: CART_BAY.z - 1.6, z1: CART_BAY.z + 1.6 });
  if (S.espresso) fixtureBoxes.push({ x0: 12.3, x1: 13.3, z0: -23.8, z1: -23.0 });
  if (isUnlocked('repair')) fixtureBoxes.push({ x0: 18.4, x1: 21.4, z0: -24, z1: -23.2 }, { x0: 24.1, x1: 25.1, z0: -24, z1: -23.0 });
  if (isUnlocked('gaming')) fixtureBoxes.push({ x0: 28.9, x1: 31.1, z0: -24, z1: -22.6 }, { x0: 32.7, x1: 35.8, z0: -24, z1: -22.85 }, { x0: 34.0, x1: 34.8, z0: -19.5, z1: -18.5 });
  nav.clear();
  for (const b of solids) nav.rect(b.x0, b.x1, b.z0, b.z1, 0.3);
  for (const b of fixtureBoxes) nav.rect(b.x0, b.x1, b.z0, b.z1, 0.35);
  nav.rect(-60, -3.2, ROAD.z0, ROAD.z1, 0); nav.rect(3.2, 60, ROAD.z0, ROAD.z1, 0);   // shoppers use the crossing
  if (!isUnlocked('wing')) nav.rect(18.3, 36, -15, 18, 0);
}
function goTo(e, target) { e.goal = target.clone ? target.clone() : V(target.x, target.z); e.path = []; e.pending = true; pathQ.push(e); }
function processPaths() {
  let n = 0;
  while (pathQ.length && n < 14) {
    const e = pathQ.shift();
    if (!e.pending) continue;
    e.path = nav.find(e.pos, e.goal); e.pending = false; n++;
  }
}
function moveAlong(e, dt) {
  e.moving = false;
  if (e.pending) return false;
  if (!e.path.length) return true;
  const t = e.path[0], dx = t.x - e.pos.x, dz = t.z - e.pos.z, d = Math.hypot(dx, dz), step = e.speed * dt;
  if (d <= step + 0.02) { e.pos.x = t.x; e.pos.z = t.z; e.path.shift(); e.moving = e.path.length > 0; return e.path.length === 0; }
  e.pos.x += (dx / d) * step; e.pos.z += (dz / d) * step; e.face = Math.atan2(dx, dz); e.moving = true; return false;
}
// if an NPC makes no progress it re-plans, and as a last resort hops to its next waypoint
function stuckCheck(e, dt) {
  e.chkT = (e.chkT || 0) + dt;
  if (e.chkT < 1.0) return;
  e.chkT = 0;
  if (!e.chkPos) e.chkPos = e.pos.clone();
  const busy = e.path.length > 0 && !e.pending;
  if (busy && e.chkPos.distanceTo(e.pos) < 0.18) {
    e.stuck = (e.stuck || 0) + 1;
    if (e.stuck === 2 && e.goal) goTo(e, e.goal);
    else if (e.stuck >= 4 && e.path.length) { const p = e.path[0]; e.pos.x = p.x; e.pos.z = p.z; e.stuck = 0; }
  } else e.stuck = 0;
  e.chkPos.copy(e.pos);
}
function collideBoxes(pos, r, list) {
  for (const b of list) {
    const cx = clamp(pos.x, b.x0, b.x1), cz = clamp(pos.z, b.z0, b.z1), dx = pos.x - cx, dz = pos.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); pos.x = cx + (dx / d) * r; pos.z = cz + (dz / d) * r; }
    else { const l = pos.x - b.x0, rr = b.x1 - pos.x, t = pos.z - b.z0, bb = b.z1 - pos.z, m = Math.min(l, rr, t, bb); if (m === l) pos.x = b.x0 - r; else if (m === rr) pos.x = b.x1 + r; else if (m === t) pos.z = b.z0 - r; else pos.z = b.z1 + r; }
  }
}

// ============================================================ STACK
const PACK_H = 0.2;
const stackY = (ent, i) => i * PACK_H;
function layoutStack(ent) { ent.stackMeshes.forEach((m, i) => { if (m.parent === ent.stackGroup) { m.position.set(0, stackY(ent, i), 0); m.rotation.set(0, 0, 0); } }); }
function addToStack(ent, kind, from) {
  const m = acquire('pack:' + kind);
  ent.stack.push(kind); ent.stackMeshes.push(m);
  m.position.copy(from); root.add(m);
  fly(m, from, () => ent.stackGroup.localToWorld(tmpV.set(0, stackY(ent, Math.max(0, ent.stackMeshes.indexOf(m))), 0)), 0.22, 0.7,
    () => { if (ent.stackMeshes.indexOf(m) < 0) return; ent.stackGroup.add(m); layoutStack(ent); });
}
function takeFromStack(ent, kind) {
  let idx = -1;
  if (kind == null) idx = ent.stack.length - 1; else for (let i = ent.stack.length - 1; i >= 0; i--) if (ent.stack[i] === kind) { idx = i; break; }
  if (idx < 0) return null;
  ent.stack.splice(idx, 1);
  const m = ent.stackMeshes.splice(idx, 1)[0];
  for (let i = flyers.length - 1; i >= 0; i--) if (flyers[i].mesh === m) flyers.splice(i, 1);
  const wp = new THREE.Vector3(); m.getWorldPosition(wp); if (m.parent) m.parent.remove(m);
  m.position.copy(wp); m.scale.setScalar(1); root.add(m); layoutStack(ent);
  return m;
}

// ============================================================ FX
const flyers = [];
function fly(mesh, from, to, dur, h, done) { flyers.push({ mesh, a: from.clone(), to, t: 0, dur, h, done }); }
function updateFlyers(dt) {
  for (let i = flyers.length - 1; i >= 0; i--) {
    const f = flyers[i]; f.t += dt; const k = Math.min(1, f.t / f.dur), b = typeof f.to === 'function' ? f.to() : f.to;
    f.mesh.position.lerpVectors(f.a, b, k); f.mesh.position.y += Math.sin(k * Math.PI) * f.h;
    if (k >= 1) { flyers.splice(i, 1); if (f.done) f.done(); }
  }
}
const pops = [];
function pop(obj, dur = 0.45) { obj.visible = true; obj.userData.baseScale = obj.userData.baseScale || obj.scale.x || 1; obj.scale.setScalar(0.01); pops.push({ obj, t: 0, dur }); }
function updatePops(dt) { for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i], b = p.obj.userData.baseScale || 1; p.t += dt; const k = Math.min(1, p.t / p.dur); p.obj.scale.setScalar(Math.max(0.01, easeOutBack(k)) * b); if (k >= 1) { p.obj.scale.setScalar(b); pops.splice(i, 1); } } }
function burstConfetti(x, z, n = 60) {
  const parts = confetti.userData.parts, cols = [0xe8332a, 0xffcf3a, 0x5fc85a, 0x2f7fe0, 0xff9fc0, 0x9a6be0];
  for (let i = 0; i < n && parts.length < 160; i++) parts.push({ p: new THREE.Vector3(x, 1, z), v: new THREE.Vector3(rand(-3, 3), rand(4, 8), rand(-3, 3)), r: new THREE.Euler(rand(0, 6), rand(0, 6), 0), w: rand(4, 12), life: rand(1.2, 2), c: new THREE.Color(pick(cols)) });
}
function updateConfetti(dt) {
  const parts = confetti.userData.parts;
  for (let i = parts.length - 1; i >= 0; i--) { const c = parts[i]; c.life -= dt; if (c.life <= 0 || c.p.y < 0) { parts.splice(i, 1); continue; } c.v.y -= 12 * dt; c.v.multiplyScalar(0.985); c.p.addScaledVector(c.v, dt); c.r.x += c.w * dt; c.r.y += c.w * 0.7 * dt; }
  confetti.count = parts.length;
  parts.forEach((c, i) => { _q.setFromEuler(c.r); _m4.compose(c.p, _q, _s); confetti.setMatrixAt(i, _m4); confetti.setColorAt(i, c.c); });
  confetti.instanceMatrix.needsUpdate = true; if (confetti.instanceColor) confetti.instanceColor.needsUpdate = true;
}
const ftexts = [], _pv = new THREE.Vector3();
function floatText(text, x, y, z, cls = '') {
  const el = document.createElement('div'); el.className = 'ftext ' + cls; el.textContent = text;
  document.getElementById('fx').appendChild(el); ftexts.push({ el, p: new THREE.Vector3(x, y, z), t: 0 });
  if (ftexts.length > 40) ftexts.shift().el.remove();
}
function toScreen(v, out) { _pv.copy(v).project(camera); out.x = (_pv.x * 0.5 + 0.5) * window.innerWidth; out.y = (-_pv.y * 0.5 + 0.5) * window.innerHeight; out.behind = _pv.z > 1; return out; }
const _sp = {};
function updateFloatText(dt) {
  for (let i = ftexts.length - 1; i >= 0; i--) {
    const f = ftexts[i]; f.t += dt; f.p.y += dt * 1.3;
    if (f.t > 1.1) { f.el.remove(); ftexts.splice(i, 1); continue; }
    toScreen(f.p, _sp);
    const sc = f.t < 0.15 ? 0.6 + (f.t / 0.15) * 0.6 : 1.2 - Math.min(0.2, f.t - 0.15);
    f.el.style.transform = `translate(${_sp.x.toFixed(1)}px,${_sp.y.toFixed(1)}px) translate(-50%,-50%) scale(${sc.toFixed(2)})`;
    f.el.style.opacity = f.t > 0.8 ? String(1 - (f.t - 0.8) / 0.3) : '1';
  }
}

// ============================================================ CHARACTERS
function makeChar(inst, scale = 1.1) {
  const mesh = inst.root; mesh.scale.setScalar(scale); root.add(mesh);
  const badge = new THREE.Sprite(faceMat('happy')); badge.visible = false; badge.renderOrder = 4; root.add(badge);
  return { inst, mesh, badge, pos: V(0, 0), path: [], speed: 2.3, face: 0, moving: false, hop: 0, pending: false, phase: rand(0, 6) };
}
function renderChar(e, dt) {
  e.phase += dt * 8;
  if (e.playAnim) { e.mesh.position.set(e.pos.x, e.playY || 0, e.pos.z); e.mesh.rotation.y = e.face; e.inst.play(e.playAnim, 0.2, e.playAnim === 'Walk' ? 0.5 : 1); e.inst.mixer.update(dt); return; }
  let y = 0;
  if (e.state === 'angry') y = Math.abs(Math.sin(e.phase * 1.2)) * 0.12;
  if (e.hop > 0) { e.hop -= dt; y += Math.sin((1 - Math.max(0, e.hop) / 0.5) * Math.PI) * 0.3; }
  e.mesh.position.set(e.pos.x, y, e.pos.z);
  let dr = e.face - e.mesh.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.mesh.rotation.y += dr * Math.min(1, dt * 12);
  const carrying = e.cartMesh || e.holdSign ? true : e.role ? !!(e.stack && e.stack.length) : (e.got > 0 && e.state !== 'leave' && e.state !== 'angry');
  if (e.hop > 0 && !e.cartMesh) e.inst.play('Cheer', 0.1);
  else if (e.moving) e.inst.play(e.cartMesh ? 'PushWalk' : carrying ? 'CarryWalk' : 'Walk', 0.15, e.speed / 2.2);
  else e.inst.play(carrying ? 'CarryIdle' : 'Idle', 0.2);
  e.inst.mixer.update(dt);
}

// ---------- shoppers
const sidewalkPoint = (side, near) => V(side * (near ? rand(6, 20) : rand(22, 45)), rand(19.3, 21.4));
function spawnShopper(opts = {}) {
  let s = shoppers.find((x) => !x.active);
  if (!s) { s = makeChar(CH.makeShopper()); shoppers.push(s); }
  s.active = true; s.mesh.visible = true; s.stuck = 0; s.chkPos = null;
  s.rush = !!opts.rush; s.mood = 1; s.got = 0; s.paid = false; s.checkout = null; s.t = 0; s.happyT = 0; s.hop = 0;
  s.speed = (s.rush ? 3.6 : 2.6) * rand(0.9, 1.1);
  s.want = pick(unlockedKinds());
  s.useCart = isUnlocked('carts') && !s.rush && Math.random() < 0.45;
  s.repair = isUnlocked('repair') && !s.rush && Math.random() < 0.18; if (s.repair) s.useCart = false;
  s.station = null; s.playAnim = null;
  s.need = s.useCart ? 3 + Math.floor(Math.random() * 4) : s.rush ? 1 + (Math.random() < 0.4 ? 1 : 0) : 1 + Math.floor(Math.random() * 3);
  const p = opts.x != null ? V(opts.x, opts.z) : sidewalkPoint(Math.random() < 0.5 ? -1 : 1, true);
  if (s.repair) { s.need = 1; s.got = 1; }
  s.pos.copy(p); s.mesh.position.copy(p);
  if (opts.wait) { s.state = 'outside'; s.pending = false; s.path = [V(opts.wx, opts.wz)]; } else enterStore(s);
  return s;
}
function enterStore(s) {
  if (s.repair) { joinQueue(s); return; }
  if (s.useCart && !s.cartMesh) { s.state = 'toCart'; goTo(s, CART_SPOT); return; }
  s.state = 'toStand'; const st = stands[s.want]; goTo(s, pick(st.spots));
}
function attachCart(s) {
  const c = acquire('cart'); c.position.set(0, 0, 0.62); c.rotation.y = 0; c.scale.setScalar(1 / 1.1); s.mesh.add(c); s.cartMesh = c; s.speed = 2.2;
}
const openCheckouts = () => CHECKOUTS.filter((c) => isUnlocked(c.id)).map((c) => checkouts[c.id]);
function joinQueue(s) {
  let best = null; for (const c of openCheckouts()) if (!!c.def.repair === !!s.repair && (!best || c.queue.length < best.queue.length)) best = c;
  s.checkout = best; best.queue.push(s); s.state = 'toQueue';
  goTo(s, queueSlot(best, best.queue.length - 1));
}
function refreshQueue(c) {
  c.queue.forEach((s, i) => {
    const slot = queueSlot(c, i);
    if (s.state === 'inQueue' || s.state === 'paying') { s.path = [slot.clone()]; s.pending = false; s.goal = slot.clone(); s.state = 'inQueue'; }
    else { s.goal = slot.clone(); if (s.path.length) s.path[s.path.length - 1] = slot.clone(); }
  });
}
function leaveStore(s, angry) {
  if (s.checkout) { const q = s.checkout.queue, i = q.indexOf(s); if (i >= 0) { q.splice(i, 1); refreshQueue(s.checkout); } s.checkout = null; }
  s.state = angry ? 'angry' : 'leave';
  goTo(s, sidewalkPoint(Math.random() < 0.5 ? -1 : 1));
  if (!angry) s.happyT = 1.3;
}
function despawn(s) {
  endPlay(s);
  s.active = false; s.mesh.visible = false; s.badge.visible = false; s.pending = false; s.path = [];
  if (s.cartMesh) { release(s.cartMesh); s.cartMesh = null; }
}
function endPlay(s) { if (s.station) { s.station.who = null; s.station = null; } s.playAnim = null; if (s.vrMesh) { release(s.vrMesh); s.vrMesh = null; } }
function tryPlay(s) {
  if (!isUnlocked('gaming') || s.rush || Math.random() > 0.4) return false;
  const free = STATIONS.filter((st) => !st.who); if (!free.length) return false;
  const st = pick(free); st.who = s; s.station = st; s.state = 'toPlay'; goTo(s, V(st.x, st.z + (st.face === Math.PI ? 0 : 0))); return true;
}
function makeAngry(s) { leaveStore(s, true); sfx.grumble(); floatText('Angry!', s.pos.x, 2.0, s.pos.z, 'angry'); if (s.rush && R.phase === 'rush') R.angry += S.staff.guard ? 0.6 : 1; }
function updateShoppers(dt) {
  const mm = (R.freeze > 0 ? 0 : R.phase === 'rush' ? 1.35 : 1) / patience() * (S.staff.guard ? 0.85 : 1);
  for (const s of shoppers) {
    if (!s.active) continue;
    const arrived = moveAlong(s, dt);
    if (s.state !== 'outside' && s.state !== 'inQueue' && s.state !== 'paying') stuckCheck(s, dt);
    switch (s.state) {
      case 'outside': s.face = Math.PI; break;
      case 'toCart': if (arrived) { attachCart(s); s.state = 'toStand'; goTo(s, pick(stands[s.want].spots)); } break;
      case 'toStand': if (arrived) { s.state = 'atStand'; s.t = 0; } break;
      case 'atStand': {
        const st = stands[s.want]; s.face = Math.atan2(st.x - s.pos.x, st.z - s.pos.z);
        if (st.stock > 0) {
          s.t += dt;
          if (s.t > 0.4) {
            s.t = 0; setStand(st, st.stock - 1); s.got++;
            const it = acquire('item:' + s.want), from = new THREE.Vector3(st.x, 0.9, st.z); it.position.copy(from); root.add(it);
            fly(it, from, () => tmpV.set(s.pos.x, 0.8, s.pos.z), 0.3, 0.5, () => release(it));
            sfx.pickup(s.got * 3);
            if (s.got >= s.need) joinQueue(s);
          }
        } else s.mood -= dt * mm / (s.rush ? 16 : 24);
        break;
      }
      case 'toQueue': if (arrived) s.state = 'inQueue'; break;
      case 'inQueue': { const c = s.checkout; if (c.queue[0] === s && arrived) s.state = 'paying'; s.face = Math.PI; s.mood -= dt * mm / (s.rush ? 26 : 40); break; }
      case 'paying': s.face = Math.PI; s.mood -= dt * mm * 0.5 / 40; break;
      case 'toPlay': if (arrived) { const st = s.station; s.state = 'playing'; s.t = 0; s.playAnim = st.anim; s.playY = st.y; s.face = st.face; s.pos.set(st.x, 0, st.z); if (st.vr) { const h = acquire('vrhead'); h.position.set(0, 1.16, 0.2); h.scale.setScalar(0.85); s.mesh.add(h); s.vrMesh = h; } } break;
      case 'playing': s.t += dt; if (s.t > 7) { const fee = Math.round(25 * upgVal('price') * (1 + 0.1 * S.perks.income)); gamingSpot.pileVal += fee; updatePile(gamingSpot); floatText('+$' + fee, gamingSpot.money.x, 1.4, gamingSpot.money.z, 'cash'); S.totalEarned += fee; incomeAcc += fee; endPlay(s); leaveStore(s, false); } break;
      case 'leave': case 'angry': if (arrived) despawn(s); break;
    }
    if (s.mood <= 0 && s.state !== 'angry' && s.state !== 'leave' && s.state !== 'outside' && s.state !== 'toPlay' && s.state !== 'playing') makeAngry(s);
    if (s.happyT > 0) s.happyT -= dt;
  }
}
const moodKey = (m) => (m > 0.6 ? 'ok' : m > 0.3 ? 'meh' : 'angry');
function updateBadge(s) {
  let mat = null;
  if (s.state === 'angry') mat = faceMat('angry');
  else if (s.happyT > 0) mat = faceMat('happy');
  else if (s.state === 'toStand' || s.state === 'atStand' || s.state === 'toCart') mat = badgeMat(s.want, s.got, s.need, moodKey(s.mood));
  else if ((s.state === 'inQueue' || s.state === 'paying' || s.state === 'toQueue') && s.mood < 0.6) mat = faceMat(s.mood > 0.3 ? 'meh' : 'angry');
  s.badge.visible = !!mat; if (!mat) return;
  s.badge.material = mat; const isB = mat.map.image.width === 160;
  s.badge.scale.set(isB ? 0.95 : 0.55, isB ? 0.48 : 0.55, 1);
  s.badge.position.set(s.mesh.position.x, 1.9 + s.mesh.position.y, s.mesh.position.z);
}
const handInst = {}; let bagInst;
function buildHands() {
  for (const k of KINDS) { const im = new THREE.InstancedMesh(PR.geo('item_' + k), PR.MAT, 400); im.count = 0; im.frustumCulled = false; im.castShadow = true; root.add(im); handInst[k] = im; }
  bagInst = new THREE.InstancedMesh(M.merge([M.RS(0x7a4cff, 0, 0.17, 0, 0.26, 0.34, 0.16), M.B(0xffcf3a, 0, 0.2, 0.081, 0.12, 0.08, 0.005)]), M.MAT, 300);
  bagInst.count = 0; bagInst.frustumCulled = false; bagInst.castShadow = true; root.add(bagInst);
}
const CART_SLOTS = [[-0.13, 0.66, 0.5], [0.13, 0.66, 0.5], [-0.13, 0.66, 0.72], [0.13, 0.66, 0.72], [0, 0.8, 0.6], [0, 0.8, 0.84]];
function updateHands() {
  const counts = {}; for (const k of KINDS) counts[k] = 0; let bags = 0;
  const put = (im, k, mp, ry, lx, ly, lz, sc) => {
    if (counts[k] >= 400) return;
    const c = Math.cos(ry), sn = Math.sin(ry);
    _m4.makeRotationY(ry); _m4.scale(_s.set(sc, sc, sc));
    _m4.setPosition(mp.x + (lx * c + lz * sn) * 1.1, mp.y + ly * 1.1, mp.z + (-lx * sn + lz * c) * 1.1); im.setMatrixAt(counts[k]++, _m4);
  };
  for (const s of shoppers) {
    if (!s.active) continue;
    const ry = s.mesh.rotation.y, mp = s.mesh.position;
    if (s.paid && (s.state === 'leave')) {
      const c = Math.cos(ry), sn = Math.sin(ry);
      if (s.cartMesh) { _m4.makeRotationY(ry); _m4.setPosition(mp.x + 0.75 * sn, mp.y + 0.38, mp.z + 0.75 * c); }
      else { _m4.makeRotationY(ry); _m4.setPosition(mp.x + 0.32 * c, mp.y + 0.22, mp.z - 0.32 * sn); }
      if (bags < 300) bagInst.setMatrixAt(bags++, _m4);
    } else if (s.got > 0 && s.state !== 'angry') {
      const im = handInst[s.want], sc = GOODS[s.want].scale;
      if (s.cartMesh) for (let i = 0; i < Math.min(6, s.got); i++) { const p = CART_SLOTS[i]; put(im, s.want, mp, ry, p[0], p[1], p[2], sc * 0.7); }
      else for (let i = 0; i < Math.min(3, s.got); i++) put(im, s.want, mp, ry, 0, 0.56 + i * 0.15, 0.36, sc * 0.7);
    }
  }
  _s.set(1, 1, 1);
  for (const k of KINDS) { handInst[k].count = counts[k]; handInst[k].instanceMatrix.needsUpdate = true; }
  bagInst.count = bags; bagInst.instanceMatrix.needsUpdate = true;
}
function separate() {
  const list = [];
  for (const s of shoppers) if (s.active && s.state !== 'outside') list.push(s);
  for (const s of staffList) list.push(s);
  const n = list.length;
  for (let i = 0; i < n; i++) {
    const a = list[i], aF = a.state === 'inQueue' || a.state === 'paying' || a.state === 'post' || a.state === 'playing';
    for (let j = i + 1; j < n; j++) {
      const b = list[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d2 = dx * dx + dz * dz;
      if (d2 >= 0.3 || d2 < 1e-6) continue;
      const bF = b.state === 'inQueue' || b.state === 'paying' || b.state === 'post' || b.state === 'playing'; if (aF && bF) continue;
      const d = Math.sqrt(d2), push = (0.55 - d) * 0.35, nx = dx / d, nz = dz / d;
      if (!aF && !bF) { a.pos.x -= nx * push; a.pos.z -= nz * push; b.pos.x += nx * push; b.pos.z += nz * push; }
      else if (aF) { b.pos.x += nx * push * 2; b.pos.z += nz * push * 2; } else { a.pos.x -= nx * push * 2; a.pos.z -= nz * push * 2; }
    }
    const dx = a.pos.x - player.pos.x, dz = a.pos.z - player.pos.z, d2 = dx * dx + dz * dz;
    if (!aF && d2 < 0.42 && d2 > 1e-6) { const d = Math.sqrt(d2); a.pos.x += (dx / d) * (0.65 - d) * 0.6; a.pos.z += (dz / d) * (0.65 - d) * 0.6; }
  }
  for (const a of list) { if (a.state === 'playing') continue; collideBoxes(a.pos, 0.25, solids); collideBoxes(a.pos, 0.25, fixtureBoxes); }
}

// ---------- staff
function hireStaff(id, silent = false) {
  const def = STAFF[id];
  if (def.role === 'accountant') { const m = seatWorker('accountant', 10.25, -19.6, Math.PI / 2, 'SitType', 0.14); if (!silent) { pop(m); burstConfetti(10.25, -19.6, 30); } return; }
  const e = makeChar(CH.makeStaff(def.look || def.role));
  e.role = def.role; e.id = id; e.state = 'start'; e.stack = []; e.stackMeshes = []; e.t = 0; e.target = null;
  const sg = new THREE.Group(); sg.position.set(0, 0.62, 0.36); e.mesh.add(sg); e.stackGroup = sg;
  e.pos.set(rand(-1, 1), 0, 15.5);
  staffList.push(e);
  if (def.role === 'cashier') { e.checkout = checkouts[def.checkout]; if (silent) e.pos.copy(e.checkout.cashierPos); goTo(e, e.checkout.cashierPos); }
  else if (def.role === 'buyer') { const p = V(GET_GOODS.x, GET_GOODS.z); if (silent) e.pos.copy(p); goTo(e, p); }
  else if (def.role === 'guard' || def.role === 'greeter') { const p = V(def.role === 'guard' ? 3.7 : -3.7, 16.7); if (silent) e.pos.copy(p); goTo(e, p); e.waveT = 0; }
  else if (def.role === 'promoter') {
    e.pos.set(rand(-6, 6), 0, 20.4); e.dir = 1; e.holdSign = true; goTo(e, V(15, 20.4));
    const sg = new THREE.Group(); sg.add(M.mesh(M.merge([M.B(0x8a5a3a, 0, 0.55, 0, 0.05, 1.1, 0.05)]), false));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.5), new THREE.MeshBasicMaterial({ map: TX.bannerTexture('SALE -70%', '#e8332a', '#fff'), side: THREE.DoubleSide })); pl.position.set(0, 1.2, 0.03); sg.add(pl);
    sg.position.set(0.12, 0.25, 0.34); e.mesh.add(sg);
  } else if (def.role === 'driver') { e.pos.set(-17.2, 0, -20.1); e.state = 'wait'; e.t = 12; }
  if (!silent) { pop(e.mesh); burstConfetti(e.pos.x, e.pos.z, 30); }
}
let buyerT = 0;
function updateStaff(dt) {
  const claimed = new Set(); for (const e of staffList) if (e.role === 'stocker' && e.target) claimed.add(e.target.k);
  for (const e of staffList) {
    e.speed = 2.8 * upgVal('staffSpd') * (S.espresso ? 1.1 : 1) * speedBoost() * (R.phase === 'rush' ? 1.15 : 1);
    const arrived = moveAlong(e, dt);
    if (e.state !== 'post') stuckCheck(e, dt);
    if (e.role === 'cashier') { if (arrived) { e.state = 'post'; e.checkout.cashier = e; e.face = 0; } }
    else if (e.role === 'buyer') {
      if (arrived) { e.state = 'post'; e.face = Math.PI; buyerT += dt; if (buyerT > 3) { buyerT = 0; for (const k of unlockedKinds()) if ((S.storage[k] || 0) < 8 && S.cash >= GOODS[k].buy) { buyGoods(k, true); e.hop = 0.5; break; } } }
    } else if (e.role === 'stocker') {
      if (e.state === 'start' || e.state === 'idle') {
        let best = null, bestF = 0.6;
        for (const k of unlockedKinds()) { if (claimed.has(k) || !(S.storage[k] > 0)) continue; if (e.id === 'stocker3' ? !GOODS[k].wing : false) continue; const f = stands[k].stock / standCap(); if (f < bestF) { bestF = f; best = stands[k]; } }
        if (best) { e.target = best; claimed.add(best.k); e.state = 'toMat'; goTo(e, matFront(best.k)); }
        else if (e.state !== 'idle' && arrived) { e.state = 'idle'; goTo(e, V(rand(-8, -2), -16.2)); }
      } else if (e.state === 'toMat' && arrived) { e.state = 'loading'; e.t = 0; }
      else if (e.state === 'loading') {
        e.face = Math.PI; e.t += dt; const k = e.target.k, need = standCap() - e.target.stock;
        if (e.t > 0.18) {
          e.t = 0;
          if (e.stack.length < Math.min(upgVal('staffCap'), need) && S.storage[k] > 0) { S.storage[k]--; refreshMat(k); addToStack(e, k, new THREE.Vector3(MAT_POS[k][0], 0.5, MAT_POS[k][1])); }
          else if (!e.stack.length) { e.target = null; e.state = 'idle'; }
          else { e.state = 'toStand'; goTo(e, e.target.spots[0]); }
        }
      } else if (e.state === 'toStand' && arrived) { e.state = 'unloading'; e.t = 0; }
      else if (e.state === 'unloading') {
        e.t += dt;
        if (e.t > 0.15) {
          e.t = 0; const st = e.target;
          if (e.stack.length && st.stock < standCap()) dropToStand(e, st);
          else { while (e.stack.length) { const k = e.stack[0]; release(takeFromStack(e, k)); S.storage[k] = (S.storage[k] || 0) + 1; refreshMat(k); } e.target = null; e.state = 'idle'; }
        }
      }
    } else if (e.role === 'guard' || e.role === 'greeter') {
      if (arrived) { e.state = 'post'; e.face = 0; }
      if (e.role === 'greeter' && e.state === 'post') { e.waveT -= dt; if (e.waveT <= 0 && shoppers.some((s) => s.active && Math.abs(s.pos.x) < 3.5 && s.pos.z > 14.5 && s.pos.z < 19 && (s.state === 'toStand' || s.state === 'toCart' || s.state === 'toQueue'))) { e.hop = 0.5; e.waveT = 2.5; } }
    } else if (e.role === 'promoter') {
      e.speed *= 0.55;
      if (arrived) { e.dir = -e.dir; goTo(e, V(e.dir * 15, 20.4)); }
    } else if (e.role === 'driver') {
      if (e.state === 'wait') {
        e.face = Math.PI / 2; e.t += dt;
        if (e.t > 20) {
          e.t = 0;
          const k = unlockedKinds().filter((k) => (S.storage[k] || 0) <= STORAGE_CAP - 15 && S.cash >= GOODS[k].buy * 2).sort((a, b) => (S.storage[a] || 0) - (S.storage[b] || 0))[0];
          if (k) { S.cash -= GOODS[k].buy * 2; e.target = k; for (let i = 0; i < 5; i++) addToStack(e, k, new THREE.Vector3(-17.6, 1, -19.6)); e.state = 'toMat'; goTo(e, matFront(k)); }
        }
      } else if (e.state === 'toMat' && arrived) { e.state = 'drop'; e.t = 0; }
      else if (e.state === 'drop') {
        e.face = Math.PI; e.t += dt;
        if (e.t > 0.2) {
          e.t = 0; const k = e.target, m = takeFromStack(e, k);
          if (m) { fly(m, m.position.clone(), new THREE.Vector3(MAT_POS[k][0], 0.4, MAT_POS[k][1]), 0.25, 0.6, () => release(m)); S.storage[k] = Math.min(STORAGE_CAP, (S.storage[k] || 0) + 3); refreshMat(k); sfx.drop(); dirty = true; }
          else { floatText('+15', MAT_POS[k][0], 1.6, MAT_POS[k][1], 'open'); e.state = 'back'; goTo(e, V(-17.2, -20.1)); }
        }
      } else if (e.state === 'back' && arrived) e.state = 'wait';
    } else if (e.role === 'manager') {
      if (arrived) {
        if (e.state === 'collect' && e.target) { collectPile(e.target, e.pos, false); e.state = 'idle'; }
        let best = null; for (const c of moneySpots()) if (c.pileVal >= 30 && (!best || c.pileVal > best.pileVal)) best = c;
        if (best && e.state !== 'collect') { e.target = best; e.state = 'collect'; goTo(e, V(best.money.x, best.money.z)); }
        else if (!best && e.state !== 'wander') { e.state = 'wander'; goTo(e, V(rand(-4, 4), rand(4, 8))); }
        else if (e.state === 'wander') e.state = 'idle';
      }
    }
    renderChar(e, dt);
    if (e.stackMeshes) e.stackMeshes.forEach((m, i) => { if (m.parent === e.stackGroup) m.position.set(0, stackY(e, i), 0); });
  }
}
function dropToStand(ent, st) {
  const m = takeFromStack(ent, st.k); if (!m) return false;
  const slot = st.slots[Math.min(st.stock, st.slots.length - 1)];
  const to = new THREE.Vector3().copy(slot).add(st.group.position);
  setStand(st, st.stock + 1); st.inst.count = Math.max(0, st.inst.count - 1);
  fly(m, m.position.clone(), to, 0.2, 0.7, () => { release(m); st.inst.count = Math.min(st.stock, st.slots.length); st.inst.instanceMatrix.needsUpdate = true; });
  sfx.drop(); dirty = true; return true;
}

// ============================================================ CHECKOUT / MONEY
function updateCheckouts(dt) {
  for (const c of openCheckouts()) {
    const here = Math.abs(player.pos.x - c.cashierPos.x) < 0.7 && Math.abs(player.pos.z - c.cashierPos.z) < 0.7;
    c.manned = here || (c.cashier && c.cashier.state === 'post');
    c.spot.material.opacity = c.manned ? 0.35 : (c.queue.length ? 0.6 + Math.sin(performance.now() / 180) * 0.35 : 0.6);
    const s = c.queue[0];
    if (s && s.state === 'paying' && c.manned) {
      c.timer += dt * upgVal('checkout') * (here ? 1.2 : 0.9);
      if (c.timer >= (c.def.repair ? 2.4 : 0.35 + 0.15 * s.need)) {
        c.timer = 0;
        const amount = c.def.repair ? Math.round((90 + 15 * unlockedKinds().length) * upgVal('price') * (1 + 0.1 * S.perks.income) * (S.staff.accountant ? 1.1 : 1)) : Math.round(s.need * sellPrice(s.want) * (s.rush ? 1.5 : 1) * (s.cartMesh ? 1.2 : 1));
        c.pileVal += amount; updatePile(c);
        S.served++; S.totalEarned += amount; incomeAcc += amount; dirty = true;
        if (s.rush && R.phase === 'rush') { R.served++; R.earned += amount; }
        const b = acquire('bill'); b.position.set(c.def.x, 1.1, c.def.z); root.add(b);
        fly(b, b.position.clone(), new THREE.Vector3(c.money.x, 0.3, c.money.z), 0.35, 0.8, () => release(b));
        floatText('+$' + amount, c.money.x, 1.4, c.money.z, 'cash'); if (c.def.repair) floatText('Fixed!', c.def.x, 2.2, c.def.z, 'open');
        sfx.pay(); if (s.mood > 0.6) sfx.cheer();
        c.queue.shift(); refreshQueue(c);
        s.checkout = null; s.paid = true; s.hop = 0.5; if (!tryPlay(s)) leaveStore(s, false);
      }
    }
  }
}
function collectPile(c, at, byPlayer = true) {
  if (c.pileVal <= 0) return;
  const amount = c.pileVal; c.pileVal = 0;
  const n = Math.min(14, Math.ceil(amount / 10));
  for (let i = 0; i < n; i++) {
    const b = acquire('bill'), from = new THREE.Vector3(c.money.x + rand(-0.4, 0.4), 0.2 + rand(0, 0.5), c.money.z + rand(-0.4, 0.4));
    b.position.copy(from); root.add(b);
    fly(b, from, () => tmpV.set(at.x, 1.5, at.z), 0.22 + i * 0.035, 1.1, () => { release(b); sfx.coin(); });
  }
  updatePile(c); S.cash += amount; dirty = true; UI.bumpCash();
  floatText('+$' + UI.fmt(amount), at.x, 2.4, at.z, 'cash big');
  if (byPlayer) S.collected = 1;
}

// ============================================================ BUYING
function buyGoods(k, silent = false, bulk = false) {
  const cost = bulk ? Math.round(GOODS[k].buy * 2.4) : GOODS[k].buy, add = bulk ? 15 : 5;
  if (S.cash < cost || (S.storage[k] || 0) >= STORAGE_CAP) { if (!silent) sfx.error(); return false; }
  S.cash -= cost; S.storage[k] = Math.min(STORAGE_CAP, (S.storage[k] || 0) + add); refreshMat(k);
  dirty = true; if (!silent) { sfx.unlock(); UI.bumpCash(); S.boughtGoods = 1; }
  floatText('+' + add, MAT_POS[k][0], 1.4, MAT_POS[k][1], 'open');
  return true;
}
function checkStuck() {
  const cheapest = Math.min(...unlockedKinds().map((k) => GOODS[k].buy));
  if (S.cash >= cheapest) return;
  for (const k of unlockedKinds()) if ((S.storage[k] || 0) > 0 || stands[k].stock > 0) return;
  if (player.stack.length) return;
  for (const c of openCheckouts()) if (c.pileVal > 0 || c.queue.length) return;
  if (shoppers.some((s) => s.active && s.got > 0)) return;
  S.storage.headphones = (S.storage.headphones || 0) + 5; refreshMat('headphones');
  UI.toast('Supplier sent 5 free headphones!', 'good');
}

// ============================================================ PLAYER
const keys = {}, joy = { active: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 };
function inputVec() {
  let x = 0, z = 0;
  if (keys.ArrowLeft || keys.KeyA) x -= 1; if (keys.ArrowRight || keys.KeyD) x += 1;
  if (keys.ArrowUp || keys.KeyW) z -= 1; if (keys.ArrowDown || keys.KeyS) z += 1;
  if (joy.active) { const m = Math.hypot(joy.dx, joy.dy); if (m > 6) { const k = Math.min(1, m / 50); x = (joy.dx / m) * k; z = (joy.dy / m) * k; } }
  const m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; }
  return { x, z };
}
const inRect = (p, r) => Math.abs(p.x - r.x) < r.w / 2 && Math.abs(p.z - r.z) < r.d / 2;
function updatePlayer(dt) {
  const p = player, inp = inputVec(), spd = BASE_SPEED * (upgVal('speed') + 0.08 * S.gymSpeed) * speedBoost();
  const wx = inp.x * CY + inp.z * SY, wz = -inp.x * SY + inp.z * CY;
  p.vel.x += (wx * spd - p.vel.x) * Math.min(1, dt * 14); p.vel.z += (wz * spd - p.vel.z) * Math.min(1, dt * 14);
  p.pos.x += p.vel.x * dt; p.pos.z += p.vel.z * dt;
  collideBoxes(p.pos, 0.38, solids); collideBoxes(p.pos, 0.38, fixtureBoxes);
  p.pos.x = clamp(p.pos.x, BOUNDS.x0, BOUNDS.x1); p.pos.z = clamp(p.pos.z, BOUNDS.z0, BOUNDS.z1);
  const sp = Math.hypot(p.vel.x, p.vel.z), moving = sp > 0.3;
  if (moving) { p.face = Math.atan2(p.vel.x, p.vel.z); idleT = 0; } else idleT += dt;
  let dr = p.face - p.group.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.group.rotation.y += dr * Math.min(1, dt * 14);
  p.group.position.set(p.pos.x, 0, p.pos.z);
  const carry = p.stack.length > 0;
  if (p.shout > 0) { p.shout -= dt; p.inst.play('Cheer', 0.08); }
  else if (moving) p.inst.play(carry ? 'CarryWalk' : 'Walk', 0.12, sp / 2.6);
  else p.inst.play(carry ? 'CarryIdle' : 'Idle', 0.2);
  p.inst.mixer.update(dt);
  const full = p.stack.length >= carryCap();
  maxLabel.visible = full; if (full) maxLabel.position.set(p.pos.x, 2.2 + Math.min(2.4, stackY(p, p.stack.length) * 1.2), p.pos.z);

  p.padT += dt;
  for (const k of unlockedKinds()) {
    const [mx, mz] = MAT_POS[k];
    if (Math.abs(p.pos.x - mx) < 1.15 && Math.abs(p.pos.z - mz) < 1.05 && p.padT > 0.11 && !full && S.storage[k] > 0) {
      p.padT = 0; S.storage[k]--; refreshMat(k);
      addToStack(p, k, new THREE.Vector3(mx + rand(-0.4, 0.4), 0.5, mz)); sfx.pickup(p.stack.length); dirty = true;
    }
  }
  for (const k of unlockedKinds()) {
    const st = stands[k], near = p.pos.x > st.box.x0 - 1.0 && p.pos.x < st.box.x1 + 1.0 && p.pos.z > st.box.z0 - 1.0 && p.pos.z < st.box.z1 + 1.0;
    if (near && p.padT > 0.09 && st.stock < standCap() && p.stack.includes(k)) { p.padT = 0; dropToStand(p, st); }
  }
  for (const c of moneySpots()) if (c.pileVal > 0 && Math.abs(p.pos.x - c.money.x) < 1.1 && Math.abs(p.pos.z - c.money.z) < 1.1) collectPile(c, p.pos);
  // recycle bin: throw away anything you carry (money never goes in)
  p.recT += dt;
  if (inRect(p.pos, RECYCLE) && p.stack.length && p.recT > 0.08) {
    p.recT = 0; const m = takeFromStack(p, null);
    if (m) { fly(m, m.position.clone(), new THREE.Vector3(RECYCLE.binX, 1.2, RECYCLE.binZ), 0.25, 0.9, () => release(m)); sfx.drop(); if (!p.stack.length) floatText('Recycled!', RECYCLE.binX, 2.2, RECYCLE.binZ, 'open'); }
  }
  // hold zones: stand for 2 seconds to open the panel
  let inHold = null; for (const h of holds) if (inRect(p.pos, h)) { inHold = h; break; }
  if (holdLock && inHold !== holdLock) holdLock = null;
  if (inHold && inHold !== holdLock && !UI.anyModal()) {
    if (activeHold !== inHold) { activeHold = inHold; holdT = 0; }
    holdT += dt;
    if (holdT >= HOLD_TIME) { holdLock = inHold; activeHold = null; holdT = 0; sfx.click(); inHold.act(); }
  } else { activeHold = null; holdT = 0; }
  for (const id in unlockPads) {
    const up = unlockPads[id], hs = up.sz / 2 + 0.1;
    if (!up.group.visible || Math.abs(p.pos.x - up.x) > hs || Math.abs(p.pos.z - up.z) > hs || S.cash <= 0) continue;
    const paid = S.paid[id] || 0, rate = Math.max(up.u.cost / (up.u.big ? 2.5 : 1.3), 80), amt = Math.min(S.cash, up.u.cost - paid, Math.ceil(rate * dt));
    if (amt > 0) {
      S.cash -= amt; S.paid[id] = paid + amt; dirty = true; sfx.unlockTick();
      if (Math.random() < 0.35) { const b = acquire('bill'); b.position.set(p.pos.x, 1.3, p.pos.z); root.add(b); fly(b, b.position.clone(), new THREE.Vector3(up.x, 0.1, up.z), 0.25, 0.6, () => release(b)); }
      if (S.paid[id] >= up.u.cost) doUnlock(id, true);
    }
  }
}

// ============================================================ UNLOCKS
const nextUnlocks = () => UNLOCKS.filter((u) => !isUnlocked(u.id) && (!u.wing || isUnlocked('wing'))).slice(0, 2);
function refreshUnlockPads() {
  const show = new Set(nextUnlocks().map((u) => u.id));
  for (const id in unlockPads) {
    const up = unlockPads[id], on = show.has(id);
    if (on && !up.group.visible) pop(up.group, 0.35);
    up.group.visible = on;
    const k = (S.paid[id] || 0) / up.u.cost; up.fill.scale.set(1, Math.max(0.001, k), 1); up.fill.position.z = up.z + up.sz * 0.45 * (1 - k);
  }
}
function applyUnlockVisuals(animate) {
  for (const k of KINDS) { const on = isUnlocked(k), g = stands[k].group; if (on && animate && !g.visible) pop(g); else g.visible = on; refreshMat(k); }
  for (const c of CHECKOUTS) { const on = isUnlocked(c.id), co = checkouts[c.id]; if (on && animate && !co.group.visible) pop(co.group); else co.group.visible = on; co.area.visible = on; co.spot.visible = on; co.pile.visible = on; }
  for (const id in DECOR) for (const m of decorObjs[id]) { if (S.decor[id] && animate && !m.visible) pop(m); else m.visible = !!S.decor[id]; }
  decorObjs.espresso.visible = !!S.espresso;
  const wing = isUnlocked('wing');
  for (const m of wingParts.open) m.visible = wing;
  for (const m of wingParts.closed) m.visible = !wing;
  partitionWall.visible = !wing;
  for (const [id, grp] of [['repair', repairGroup], ['gaming', gamingGroup]]) { if (isUnlocked(id) && animate && !grp.visible) pop(grp); else grp.visible = isUnlocked(id); }
  gamingSpot.area.visible = gamingSpot.pile.visible = isUnlocked('gaming');
  if (isUnlocked('carts') && animate && !cartBayGroup.visible) pop(cartBayGroup); else cartBayGroup.visible = isUnlocked('carts');
  rebuildWorldCollision(); refreshUnlockPads(); updateLevel();
}
function updateLevel() { const done = UNLOCKS.filter((u) => isUnlocked(u.id)).length; UI.setLevel(1 + done, done / UNLOCKS.length); }
function doUnlock(id, animate) {
  S.unlocked[id] = 1; delete S.paid[id];
  if (GOODS[id]) S.storage[id] = (S.storage[id] || 0) + 10;
  applyUnlockVisuals(animate);
  if (!animate) return;
  const up = unlockPads[id];
  sfx.unlock(); burstConfetti(up.x, up.z, 70); shakeT = 0.25; floatText('OPEN!', up.x, 2.2, up.z, 'open');
  if (GOODS[id]) { S.gems += 2; showNewGood(id); }
  if (id === 'wing') { SDK.happyTime(); S.gems += 5; UI.bigBanner('EAST WING OPEN!', 'sale'); burstConfetti(27, 0, 120); }
  if (id === 'carts') UI.toast('Shoppers can now grab carts and buy more!', 'good');
  save(); SDK.sendScore(S.served); maybeComplete();
}
function showNewGood(k) {
  const m = UI.modal({ cls: 'reward', closeable: true, body: `<div class="rtitle">NEW GADGET<br>UNLOCKED!</div><div class="rbox"><div class="rays"></div><img src="${TX.iconDataURL(k, 128)}" alt=""></div><div class="rname">${GOODS[k].name}</div><div class="rgem">Reward: ${UI.ICON.gem} 2</div><div class="rtap">Tap to continue</div>`, buttons: [] });
  m.box.addEventListener('click', () => m.close());
}

// ============================================================ RUSH
function rushSize() { if (S.rushCount === 0) return 12; let n = Math.min(80, 22 + 8 * S.rushCount) * (1 + 0.1 * S.ads + (S.billboard ? 0.15 : 0)); if (R.double) n *= 2; return Math.round(n); }
function updateRush(dt) {
  if (R.freeze > 0) R.freeze -= dt; if (R.skillCd > 0) R.skillCd -= dt;
  if (R.phase === 'calm') {
    if (S.tut >= 6) S.rushTimer -= dt;
    UI.setRushTimer(S.rushTimer, S.tut >= 6);
    if (S.rushTimer <= 10 && !R.crowdSpawned) spawnCrowd();
    if (S.rushTimer <= 9 && !R.offered && S.rushCount > 0) { R.offered = true; offerDouble(); }
    if (S.rushTimer <= 0) startRush();
  } else if (R.phase === 'rush') {
    R.t += dt; R.releaseT -= dt;
    while (R.releaseT <= 0 && (R.waiting.length || R.spawned < R.size)) {
      R.releaseT += 0.15;
      if (R.waiting.length) { const s = R.waiting.shift(); if (s.active && s.state === 'outside') { s.rush = true; s.useCart = false; enterStore(s); } }
      else if (shoppers.filter((s) => s.active).length < 140) { spawnShopper({ rush: true, x: rand(-6, 6), z: rand(19.3, 21.3) }); R.spawned++; } else break;
    }
    const chaos = R.angry / Math.max(4, R.size * 0.3);
    UI.setChaos(chaos, RUSH_LEN - R.t);
    const left = shoppers.some((s) => s.active && s.rush && s.state !== 'leave' && s.state !== 'angry');
    if (chaos >= 1) meltdown(); else if (R.t >= RUSH_LEN || (R.t > 8 && !left && !R.waiting.length && R.spawned >= R.size)) endRush(false);
  }
  UI.setSkill(R.phase === 'rush', R.skillCd > 0 ? 1 - R.skillCd / skillCd() : 1, R.freeze > 0);
}
function spawnCrowd() {
  R.crowdSpawned = true; R.size = rushSize();
  const n = Math.min(R.size, 40); R.waiting = [];
  for (let i = 0; i < n; i++) { const row = Math.floor(i / 10), col = i % 10; R.waiting.push(spawnShopper({ rush: true, wait: true, x: (i % 2 ? -1 : 1) * rand(14, 30), z: rand(19.3, 21.4), wx: -4.5 + col + rand(-0.2, 0.2), wz: 19.0 + row * 0.75 })); }
  R.spawned = n; UI.bigBanner('RUSH INCOMING!', 'warn');
}
function offerDouble() {
  const b = document.getElementById('doubleBtn'); b.classList.remove('hidden');
  b.onclick = async (e) => { e.stopPropagation(); b.classList.add('hidden'); pendingAd = true; const ok = await SDK.requestRewardedAd('double_rush'); pendingAd = false; if (ok && R.phase === 'calm') { R.double = true; R.size = rushSize(); UI.toast('DOUBLE RUSH! 2x shoppers', 'good'); } };
  setTimeout(() => b.classList.add('hidden'), 8500);
}
function startRush() {
  R.phase = 'rush'; R.t = 0; R.served = 0; R.angry = 0; R.earned = 0; R.releaseT = 0;
  if (!R.crowdSpawned) spawnCrowd();
  document.getElementById('doubleBtn').classList.add('hidden');
  sfx.siren(); setRushMusic(true); UI.flash('rgba(255,80,60,0.5)'); UI.bigBanner('DOORS OPENING!', 'rush'); shakeT = 0.6; door.burst = 1.2;
}
const skillCd = () => 30 * (1 - 0.1 * S.perks.skill);
function useSkill() {
  if (R.phase !== 'rush' || R.skillCd > 0) return;
  R.freeze = 8; R.skillCd = skillCd(); player.shout = 0.6;
  for (const s of shoppers) if (s.active && s.state !== 'angry') s.mood = Math.min(1, s.mood + 0.25);
  sfx.shout(); UI.bigBanner('SALE!', 'sale'); UI.flash('rgba(255,207,58,0.45)');
}
function meltdown() { sfx.crash(); UI.vignette(true); shakeT = 1.0; UI.bigBanner('MELTDOWN!', 'riot'); for (const s of shoppers) if (s.active && s.rush && s.state !== 'leave' && s.state !== 'angry') leaveStore(s, true); endRush(true); }
function endRush(melt) {
  R.phase = 'results'; setRushMusic(false);
  for (const s of R.waiting) if (s.active) { s.rush = false; enterStore(s); }
  R.waiting = []; for (const s of shoppers) s.rush = false;
  const ratio = R.size ? R.served / R.size : 0, stars = melt ? 1 : ratio >= 0.65 ? 3 : ratio >= 0.35 ? 2 : 1;
  const bonus = Math.round(R.earned * (melt ? 0.25 : 0.5) * (S.billboard ? 1.25 : 1)) + 10 * stars;
  setTimeout(() => showResults(stars, bonus, melt), melt ? 1500 : 700);
}
function showResults(stars, bonus, melt) {
  UI.vignette(false);
  const starHtml = [0, 1, 2].map((i) => `<span class="rstar ${i < stars ? 'on' : ''}" style="animation-delay:${0.15 + i * 0.25}s">${i < stars ? UI.ICON.star : UI.ICON.starGrey}</span>`).join('');
  for (let i = 0; i < stars; i++) setTimeout(() => sfx.star(i), 150 + i * 250);
  if (stars === 3) SDK.happyTime();
  const finish = (mult) => {
    S.cash += bonus * mult; S.gems += stars; S.rushCount++; if (stars === 3) S.threeStar++;
    UI.bumpCash(); burstConfetti(player.pos.x, player.pos.z, 40); floatText('+$' + UI.fmt(bonus * mult), player.pos.x, 2.6, player.pos.z, 'cash big');
    R.phase = 'calm'; R.offered = false; R.crowdSpawned = false; R.double = false; S.rushTimer = 150;
    dirty = true; save(); SDK.sendScore(S.served); maybeComplete();
    if (sessionT > 180 && sessionT - lastInterstitial > 90) { lastInterstitial = sessionT; SDK.requestInterstitialAd(); }
  };
  UI.modal({ title: melt ? 'Meltdown! Rush over' : 'Rush complete!', cls: 'results', closeable: false,
    body: `<div class="stars">${starHtml}</div><div class="rgrid"><div><b>${R.served}</b><span>served</span></div><div><b>${R.angry}</b><span>angry</span></div><div><b>$${UI.fmt(R.earned)}</b><span>earned</span></div></div><div class="bonus">Bonus ${UI.ICON.cash} <b>${UI.fmt(bonus)}</b> &nbsp; ${UI.ICON.gem} <b>+${stars}</b></div>`,
    buttons: [{ label: 'Claim x2', cls: 'ad', ad: true, onClick: async () => { pendingAd = true; const ok = await SDK.requestRewardedAd('rush_claim_x2'); pendingAd = false; finish(ok ? 2 : 1); } }, { label: 'Claim', cls: 'plain', onClick: () => finish(1) }] });
}
function maybeComplete() {
  if (S.complete || UNLOCKS.some((u) => !isUnlocked(u.id)) || S.threeStar < 3) return;
  S.complete = 1; save(); sfx.unlock(); burstConfetti(player.pos.x, player.pos.z, 100);
  UI.modal({ title: 'Store complete!', body: `<p class="big">${hasIcon('trophy') ? iconHTML('trophy') : UI.ICON.star}</p><p>You have finished all of the content in this version. New stores are coming in a future update.</p><p>${STORE_NAME} stays open: keep surviving Rushes to grow your cash and gems.</p>`, buttons: [{ label: 'Keep playing', cls: 'go' }] });
}

// ============================================================ GUIDE (state-based: never gets stuck on a finished step)
function updateTut() {
  if (S.tut === 0 && (player.stack.length || stands.headphones.stock > 0 || S.served > 0)) S.tut = 1;
  if (S.tut === 1 && (stands.headphones.stock > 0 || S.served > 0)) S.tut = 2;
  if (S.tut === 2 && S.served > 0) S.tut = 3;
  if (S.tut === 3 && S.collected) S.tut = 4;
  if (S.tut === 4 && (S.boughtGoods || isUnlocked('phone'))) S.tut = 5;
  if (S.tut === 5 && isUnlocked('phone')) S.tut = 6;
  if (S.tut === 6 && S.openedManager) S.tut = 7;
}
const matPos = (k) => ({ x: MAT_POS[k][0], z: MAT_POS[k][1] });
function guideTarget() {
  updateTut();
  const c1 = checkouts.checkout1, hp = stands.headphones;
  switch (S.tut) {
    case 0: UI.hint('Walk onto the boxes to pick them up'); return matPos('headphones');
    case 1: UI.hint('Walk next to the stand to fill it'); return player.stack.includes('headphones') ? hp : matPos('headphones');
    case 2:
      if (c1.queue.length && c1.queue[0].state === 'paying') { UI.hint('Stand behind the counter'); return c1.cashierPos; }
      UI.hint('Shoppers are coming!');
      if (player.stack.includes('headphones')) return hp;
      return hp.stock < 2 && S.storage.headphones > 0 ? matPos('headphones') : c1.cashierPos;
    case 3: UI.hint('Collect your money'); return c1.money;
    case 4: UI.hint('Stand on GET GOODS for 2 seconds'); return GET_GOODS;
    case 5: UI.hint(S.cash + (S.paid.phone || 0) >= 300 ? 'Unlock Phones' : 'Earn $300 to unlock Phones'); return S.cash + (S.paid.phone || 0) >= 300 ? unlockPads.phone : smartTarget();
    case 6: UI.hint('Visit the Manager room to upgrade'); return holds.find((h) => h.id === 'upgrades');
  }
  if (!S.seenTown && S.cash >= 400 && S.rushCount >= 1) { UI.hint('Cross the street: the shops sell things for your store!'); return holds.find((h) => h.id === 'furniture'); }
  UI.hint('');
  return idleT > 4 ? smartTarget() : null;
}
function smartTarget() {
  for (const u of nextUnlocks()) if (S.cash >= u.cost - (S.paid[u.id] || 0)) return unlockPads[u.id];
  for (const c of openCheckouts()) if (c.queue.length && !c.manned && !c.cashier) return c.cashierPos;
  for (const c of openCheckouts()) if (c.pileVal >= 40) return c.money;
  for (const k of unlockedKinds()) if (stands[k].stock === 0) { if (player.stack.includes(k)) return stands[k]; if (S.storage[k] > 0) return matPos(k); return GET_GOODS; }
  return null;
}
function updateArrow(dt) {
  const t = guideTarget(), show = !!t && !UI.anyModal();
  arrow.visible = show;
  const ea = document.getElementById('edgeArrow');
  if (!show) { ea.classList.add('hidden'); return; }
  arrow.position.set(t.x, 1.7 + Math.abs(Math.sin(performance.now() / 250)) * 0.4, t.z); arrow.rotation.y += dt * 2;
  toScreen(tmpV.set(t.x, 1, t.z), _sp);
  const W = window.innerWidth, H = window.innerHeight, m = 46;
  const off = _sp.behind || _sp.x < m || _sp.x > W - m || _sp.y < m + 60 || _sp.y > H - m;
  ea.classList.toggle('hidden', !off);
  if (off) {
    const cx = W / 2, cy = H / 2; let dx = _sp.x - cx, dy = _sp.y - cy; if (_sp.behind) { dx = -dx; dy = -dy; }
    const k = Math.min((W / 2 - m) / Math.abs(dx || 1e-3), (H / 2 - m - 30) / Math.abs(dy || 1e-3));
    ea.style.transform = `translate(${cx + dx * k}px,${cy + dy * k}px) translate(-50%,-50%) rotate(${Math.atan2(dy, dx)}rad)`;
  }
}

// ============================================================ SPAWNING
let spawnT = 1.5;
function updateSpawning(dt) {
  if (S.tut < 2 && stands.headphones.stock === 0) return;
  const n = unlockedKinds().length;
  const interval = Math.max(1.2, 5.0 - 0.45 * n) / spawnMult() * (S.tut < 4 ? 0.8 : 1);
  const maxN = Math.round((3 + n * 2 + openCheckouts().length * 2) * spawnMult());
  spawnT -= dt;
  if (spawnT <= 0) {
    spawnT = interval * rand(0.7, 1.3);
    let cur = 0; for (const s of shoppers) if (s.active && !s.rush && s.state !== 'leave' && s.state !== 'angry') cur++;
    if (cur < maxN && R.phase !== 'rush') spawnShopper();
  }
}

// ============================================================ LIVING TOWN
// traffic light: 0 green (cars go), 1 yellow, 2 red (people cross)
const LIGHT_T = [9, 2, 6];
function updateLights(dt) {
  lights.t += dt;
  if (lights.t >= LIGHT_T[lights.phase]) { lights.t = 0; lights.phase = (lights.phase + 1) % 3; }
  const on = [lights.phase === 2, lights.phase === 1, lights.phase === 0];
  for (const bulbs of lights.lamps) bulbs.forEach((b, i) => { b.material.color.setHex(on[i] ? [0xff3b30, 0xffd23f, 0x4cd964][i] : 0x3a3a40); });
}
let honkT = 0;
function updateCars(dt) {
  honkT -= dt;
  for (const c of cars) {
    const dir = c.lane.dir, front = c.x + dir * 1.8;
    let target = 7.5;
    const stopX = dir > 0 ? -3.6 : 3.6, toStop = dir * (stopX - front);
    if (lights.phase !== 0 && toStop > -0.2 && toStop < 9) target = Math.min(target, Math.max(0, toStop * 1.2));
    for (const o of cars) { if (o === c || o.lane !== c.lane) continue; const gap = dir * (o.x - c.x) - 3.8; if (gap > -1 && gap < 7) target = Math.min(target, Math.max(0, (gap - 1) * 1.3)); }
    const blockers = [player.pos, ...walkers.map((w) => w.pos)];
    for (const b of blockers) {
      const ahead = dir * (b.x - front);
      if (Math.abs(b.z - c.lane.z) < 1.7 && ahead > -0.5 && ahead < 4) { target = 0; if (b === player.pos) { c.honk += dt; if (c.honk > 1.2 && honkT <= 0) { honkT = 3; sfx.honk && sfx.honk(); floatText('BEEP!', c.x, 2.2, c.lane.z, 'angry'); c.honk = 0; } } }
    }
    c.v += (target - c.v) * Math.min(1, dt * (target < c.v ? 5 : 1.5));
    c.x += dir * c.v * dt;
    if (c.x > 75) c.x = -75; if (c.x < -75) c.x = 75;
    c.m.position.x = c.x; c.m.position.y = c.v > 0.5 ? Math.abs(Math.sin(c.x * 2)) * 0.015 : 0;
  }
}
// pedestrians walk the sidewalks and use the zebra crossing on red
function buildWalkers() {
  for (let i = 0; i < 10; i++) {
    const w = makeChar(CH.makeShopper(), 1.05);
    const far = i % 2 === 1;
    w.pos.set(rand(-44, 44), 0, far ? rand(31, 33.8) : rand(19.2, 21.6)); w.side = far ? 1 : 0; w.state = 'walk'; w.speed = rand(1.6, 2.3);
    w.badge.visible = false; nextWalk(w); walkers.push(w);
  }
}
const sideZ = (side) => (side ? rand(31, 33.8) : rand(19.2, 21.6));
function nextWalk(w) {
  if (Math.random() < 0.35) { w.state = 'toCross'; w.path = [V(rand(-1.8, 1.8), w.side ? 31.0 : 22.0)]; }
  else { w.state = 'walk'; w.path = [V(rand(-46, 46), sideZ(w.side))]; }
}
function updateWalkers(dt) {
  for (const w of walkers) {
    const arrived = moveAlong(w, dt);
    if (w.state === 'toCross' && arrived) { w.state = 'waitCross'; w.face = w.side ? Math.PI : 0; }
    else if (w.state === 'waitCross') { if (lights.phase === 2 && lights.t < LIGHT_T[2] - 2.5) { w.state = 'crossing'; w.side = 1 - w.side; w.path = [V(w.pos.x + rand(-0.6, 0.6), w.side ? 31.0 : 22.0)]; } }
    else if (arrived) nextWalk(w);
    renderChar(w, dt);
  }
}
function updateBirds(dt, t) {
  for (const b of birds) {
    const flap = Math.sin(t * (b.mode === 'ground' ? 0 : 14) + b.ph);
    const [wl, wr] = b.g.userData.w;
    if (b.mode === 'flock') {
      const a = t * 0.35 + b.ph;
      b.g.position.set(-32 + Math.cos(a) * b.r, b.h + Math.sin(t * 1.3 + b.ph) * 0.6, 2 + Math.sin(a) * b.r);
      b.g.rotation.y = -a; wl.rotation.z = flap * 0.7; wr.rotation.z = -flap * 0.7;
    } else if (b.mode === 'ground') {
      b.g.position.set(b.home.x, Math.max(0, Math.sin(t * 6 + b.ph)) * 0.04, b.home.z); b.g.rotation.x = Math.max(0, Math.sin(t * 3 + b.ph)) * 0.5;
      wl.rotation.z = 0.15; wr.rotation.z = -0.15;
      if (Math.hypot(player.pos.x - b.home.x, player.pos.z - b.home.z) < 3.2) { b.mode = 'flee'; b.t = 0; b.vel = new THREE.Vector3(b.home.x - player.pos.x, 0, b.home.z - player.pos.z).normalize().multiplyScalar(5); b.g.rotation.x = 0; }
    } else if (b.mode === 'flee') {
      b.t += dt; b.g.position.x += b.vel.x * dt; b.g.position.z += b.vel.z * dt; b.g.position.y += 3 * dt;
      b.g.rotation.y = Math.atan2(b.vel.x, b.vel.z); wl.rotation.z = flap * 0.8; wr.rotation.z = -flap * 0.8;
      if (b.t > 7) { b.mode = 'ground'; }
    }
  }
}
let vendT = 0, tickT = 0;
function updateTown(dt) {
  const t = performance.now() / 1000;
  updateLights(dt); updateCars(dt); updateWalkers(dt); updateBirds(dt, t);
  const _e = new THREE.Euler();
  trees.forEach((tr, i) => { _e.set(Math.cos(t * 0.6 + tr.ph) * 0.02, tr.ry, Math.sin(t * 0.8 + tr.ph) * 0.025); _q.setFromEuler(_e); _m4.compose(tmpV.set(tr.x, 0, tr.z), _q, _s.set(tr.s, tr.s, tr.s)); treeInst.setMatrixAt(i, _m4); });
  _s.set(1, 1, 1); treeInst.instanceMatrix.needsUpdate = true;
  for (const j of jets) { const k = j.userData.base + Math.sin(t * 3 + j.userData.ph * 2) * 0.12; j.scale.y = k; j.material.opacity = 0.5 + Math.sin(t * 5 + j.userData.ph) * 0.1; }
  tickT += dt; if (tickT > 0.08) { tickT = 0; ticker.update(t); }
  const minute = (sessionT / 6) % 60, hour = (8 + sessionT / 360) % 12;
  for (const c of clockHands) { c.m.rotation.z = -minute / 60 * Math.PI * 2; c.h.rotation.z = -hour / 12 * Math.PI * 2; }
  for (const w of officeWorkers) w.mixer.update(dt);
  if (S.decor.vending || S.savings) { vendT += dt; if (vendT >= 1) { vendT -= 1; const g = (S.decor.vending ? 2 : 0) + (S.savings ? 4 : 0); S.cash += g; incomeAcc += g; } }
  if (boostT > 0) { boostT -= dt; if (boostT <= 0) UI.toast('Coffee boost over', ''); }
}

// ============================================================ CAMERA / ZOOM
function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  camDist = Math.min(60, Math.max(3.9 / (t * camera.aspect), 4.8 / t));
}
function setZoom(z) { S.settings.zoom = clamp(z, 0.6, 2.4); dirty = true; }
function updateCamera(dt) {
  camTarget.x += (player.pos.x - camTarget.x) * Math.min(1, dt * 4);
  camTarget.z += (player.pos.z - camTarget.z) * Math.min(1, dt * 4);
  rushZoom += ((R.phase === 'rush' ? 0.93 : 1) - rushZoom) * Math.min(1, dt * 2);
  const D = camDist * S.settings.zoom * rushZoom;
  camera.position.set(camTarget.x + SY * Math.cos(PITCH) * D, Math.sin(PITCH) * D, camTarget.z + CY * Math.cos(PITCH) * D);
  if (shakeT > 0) { shakeT -= dt; camera.position.x += rand(-1, 1) * shakeT * 0.35; camera.position.y += rand(-1, 1) * shakeT * 0.3; }
  camera.lookAt(camTarget.x, 0.4, camTarget.z);
  const sz = clamp(D * 0.45, 16, 38);
  if (sun.shadow.camera.right !== sz) { Object.assign(sun.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz }); sun.shadow.camera.updateProjectionMatrix(); }
  sun.position.set(camTarget.x + 6, 24, camTarget.z + 10); sun.target.position.set(camTarget.x, 0, camTarget.z);
}
function updateWorldFx(dt) {
  let near = door.burst > 0; if (door.burst > 0) door.burst -= dt;
  if (!near) { if (Math.abs(player.pos.x) < 3 && Math.abs(player.pos.z - 18) < 2.4) near = true; else for (const s of shoppers) if (s.active && Math.abs(s.pos.x) < 3 && Math.abs(s.pos.z - 18) < 2.2) { near = true; break; } }
  door.open += ((near ? 1 : 0) - door.open) * Math.min(1, dt * (door.burst > 0 ? 14 : 6));
  door.l.position.x = -1.2 - door.open * 2.0; door.r.position.x = 1.2 + door.open * 2.0;
  const tt = performance.now() / 1000;
  for (const b of balloons) { b.rotation.z = Math.sin(tt * 1.3 + b.userData.ph) * 0.12; b.rotation.x = Math.cos(tt * 1.1 + b.userData.ph) * 0.08; b.position.y = Math.sin(tt * 2 + b.userData.ph) * 0.08; }
  for (const h of holds) { const k = h === activeHold ? 1.08 : 1 + Math.sin(tt * 3 + h.x) * 0.03; h.mesh.scale.set(k, k, 1); }
  const rk = 1 + Math.sin(tt * 3) * 0.03; RECYCLE.mesh.scale.set(rk, rk, 1);
  // town buildings fade out when they stand between the camera and the player
  for (const t of TOWN) {
    const hide = player.pos.z > 29 && player.pos.z < SHOP_Z + 4 && Math.abs(player.pos.x - t.x) < 8.5;
    t.fade += ((hide ? 0.22 : 1) - t.fade) * Math.min(1, dt * 6);
    t.bld.material.opacity = t.fade; t.bld.material.depthWrite = t.fade > 0.95; t.bld.castShadow = t.fade > 0.95;
  }
  for (const f of floaters) f.position.y = f.userData.y + Math.sin(tt * 2.2 + f.userData.ph) * 0.12;
  const ring = document.getElementById('holdRing');
  if (activeHold) {
    toScreen(tmpV.set(player.pos.x, 2.4, player.pos.z), _sp);
    ring.classList.remove('hidden'); ring.style.transform = `translate(${_sp.x}px,${_sp.y}px) translate(-50%,-50%)`;
    ring.style.setProperty('--p', (holdT / HOLD_TIME * 360).toFixed(0) + 'deg'); ring.querySelector('span').textContent = activeHold.text;
  } else ring.classList.add('hidden');
}

// ============================================================ LOOP
function frame(now) { rafId = 0; if (paused) return; const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; step(dt); renderer.render(scene, camera); rafId = requestAnimationFrame(frame); }
let stuckT = 0;
function step(dt) {
  sessionT += dt;
  if (testMoney && S.cash < TEST_CASH) S.cash = TEST_CASH;
  processPaths();
  updatePlayer(dt); updateSpawning(dt); updateShoppers(dt); updateStaff(dt); separate();
  for (const s of shoppers) if (s.active) { renderChar(s, dt); updateBadge(s); }
  updateHands(); updateCheckouts(dt); updateRush(dt); updateTown(dt);
  updateFlyers(dt); updatePops(dt); updateConfetti(dt); updateFloatText(dt);
  updateArrow(dt); updateWorldFx(dt); updateCamera(dt);
  UI.setCash(S.cash); UI.setGems(S.gems); refreshUnlockPads();
  if (UI.anyModal()) SDK.gameplayStop(); else SDK.gameplayStart();
  UI.showSide('giftBtn', sessionT > 75 && sessionT - lastGift > 150 && S.tut >= 7);
  UI.setBoost(boostT);
  incomeT += dt; if (incomeT >= 5) { if (R.phase === 'calm') S.incomeRate = S.incomeRate * 0.85 + (incomeAcc / incomeT) * 0.15; incomeAcc = 0; incomeT = 0; }
  stuckT += dt; if (stuckT > 2) { stuckT = 0; checkStuck(); }
  saveT += dt; if (saveT > 10 && dirty) save();
}

// ============================================================ SAVE
function serialize() {
  S.savedAt = Date.now();
  for (const k of KINDS) if (isUnlocked(k)) S.stands[k] = stands[k].stock;
  for (const id in checkouts) S.piles[id] = checkouts[id].pileVal;
  S.piles.gaming = gamingSpot.pileVal;
  const out = JSON.parse(JSON.stringify(S));
  for (const k of player.stack) out.storage[k] = (out.storage[k] || 0) + 1;
  return JSON.stringify(out);
}
function save() { saveT = 0; dirty = false; SDK.saveData(serialize()); }
function applySave(str) {
  if (!str) return false;
  try {
    const d = JSON.parse(str);
    if (!d || typeof d !== 'object' || d.v !== 6) return false;
    S = Object.assign(defaultState(), d);
    for (const key of ['upg', 'perks', 'settings']) S[key] = Object.assign(defaultState()[key], d[key] || {});
    S.unlocked = Object.assign({ headphones: 1, checkout1: 1 }, d.unlocked || {});
    for (const key of ['storage', 'stands', 'piles', 'paid', 'staff', 'decor']) S[key] = d[key] || {};
    for (const k in S.upg) if (UPG[k]) S.upg[k] = clamp(S.upg[k] | 0, 0, UPG[k].max);
    S.cash = Math.max(0, Number(S.cash) || 0); S.gems = Math.max(0, Number(S.gems) || 0);
    S.settings.zoom = clamp(Number(S.settings.zoom) || 1, 0.6, 2.4);
    return true;
  } catch (e) { SDK.logWarning(); return false; }
}

// ============================================================ PANELS
function card({ icon, title, info, btn }) { return `<div class="card">${icon ? `<div class="cicon">${icon}</div>` : ''}<b>${title}</b><span>${info}</span>${btn}</div>`; }
const imgIcon = (k) => `<img src="${TX.iconDataURL(k, 96)}" alt="">`;
const cashBtn = (attr, cost, dis, lbl) => `<button class="btn small buy" ${attr} ${dis ? 'disabled' : ''}>${lbl || UI.ICON.cash + ' ' + UI.fmt(cost)}</button>`;
const lockedCard = (name, why) => `<div class="card locked"><div class="cicon">${UI.ICON.lock}</div><b>${name}</b><span>${why}</span></div>`;
let shopTab = 'goods';
function openShop(tab) {
  if (tab === 'upgrade') S.openedManager = 1;
  shopTab = tab || shopTab;
  const isGoods = shopTab === 'goods';
  const freeReady = sessionT - (S.freeUpgAt ?? -999) > 180 || (S.freeUpgAt ?? 0) > sessionT;
  const render = (box) => {
    const tabs = isGoods ? [] : [['upgrade', 'Upgrade'], ['gems', 'Gems']];
    let body = '';
    if (shopTab === 'goods') {
      body = `<div class="grid">${KINDS.filter((k) => !GOODS[k].wing || isUnlocked('wing')).map((k) => {
        const g = GOODS[k];
        if (!isUnlocked(k)) return lockedCard(g.name, 'Unlock in store');
        const full = (S.storage[k] || 0) >= STORAGE_CAP;
        return card({ icon: imgIcon(k), title: g.name, info: `Stock <em>${S.storage[k] || 0}</em> &middot; +5 &middot; sells $${Math.round(sellPrice(k))}`, btn: cashBtn(`data-buy="${k}"`, g.buy, S.cash < g.buy || full, full ? 'FULL' : null) });
      }).join('')}</div>${isUnlocked('wing') ? '' : '<p class="note">Open the East Wing for VR, consoles, watches, drones and cameras.</p>'}`;
    } else if (shopTab === 'upgrade') {
      body = `<div class="rows">${Object.keys(UPG).map((k) => {
        const u = UPG[k], lvl = S.upg[k], maxed = lvl >= u.max, cost = upgCost(k);
        const pips = Array.from({ length: u.max + 1 }, (_, i) => `<i class="${i <= lvl ? 'on' : ''}"></i>`).join('');
        return `<div class="row"><div class="rinfo"><b>${u.name}</b><span>${u.show(u.val(lvl))}${maxed ? '' : ' &rarr; ' + u.show(u.val(lvl + 1))}</span><div class="pips">${pips}</div></div>${maxed ? '<button class="btn small" disabled>MAX</button>' : cashBtn(`data-upg="${k}"`, cost, S.cash < cost)}</div>`;
      }).join('')}</div>` + (freeReady ? `<button class="btn ad wide" data-free="1">${UI.ICON.play} Free upgrade (cheapest)</button>` : '');
    } else {
      body = `<div class="rows">${Object.keys(PERKS).map((k) => { const p = PERKS[k], lvl = S.perks[k], maxed = lvl >= p.max, cost = 2 * (lvl + 1); return `<div class="row"><div class="rinfo"><b>${p.name}</b><span>Lv ${lvl}/${p.max} &middot; ${p.desc}</span></div>${maxed ? '<button class="btn small" disabled>MAX</button>' : `<button class="btn small buy gem" data-perk="${k}" ${S.gems < cost ? 'disabled' : ''}>${UI.ICON.gem} ${cost}</button>`}</div>`; }).join('')}</div><p class="note">Earn gems by unlocking gadgets and surviving Rushes.</p>`;
    }
    box.querySelector('.mbody').innerHTML = (tabs.length ? `<div class="tabs">${tabs.map(([id, l]) => `<button class="tab ${shopTab === id ? 'on' : ''}" data-tab="${id}">${l}</button>`).join('')}</div>` : '') + body;
  };
  const { box } = UI.modal({ title: isGoods ? 'Get Goods' : 'Manager', cls: 'panel shop', xbtn: true, buttons: [] });
  render(box);
  box.addEventListener('click', async (e) => {
    const t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.dataset.tab) { shopTab = t.dataset.tab; sfx.click(); render(box); return; }
    if (t.dataset.buy) { buyGoods(t.dataset.buy); save(); render(box); return; }
    if (t.dataset.upg) { const k = t.dataset.upg, cost = upgCost(k); if (S.cash >= cost && S.upg[k] < UPG[k].max) { S.cash -= cost; S.upg[k]++; sfx.unlock(); if (k === 'stand') for (const s of KINDS) setStand(stands[s], stands[s].stock); save(); } render(box); return; }
    if (t.dataset.perk) { const k = t.dataset.perk, cost = 2 * (S.perks[k] + 1); if (S.gems >= cost && S.perks[k] < PERKS[k].max) { S.gems -= cost; S.perks[k]++; sfx.unlock(); save(); } render(box); return; }
    if (t.dataset.free) {
      t.disabled = true; pendingAd = true; const ok = await SDK.requestRewardedAd('free_upgrade'); pendingAd = false;
      if (ok) { const ks = Object.keys(UPG).filter((k) => S.upg[k] < UPG[k].max).sort((a, b) => upgCost(a) - upgCost(b)); if (ks.length) { S.upg[ks[0]]++; S.freeUpgAt = sessionT; UI.toast(UPG[ks[0]].name + ' up!', 'good'); save(); } }
      render(box);
    }
  });
}
function openStaff() {
  const render = (box) => {
    box.querySelector('.mbody').innerHTML = `<div class="rows">${Object.keys(STAFF).map((id) => {
      const d = STAFF[id], hired = S.staff[id], avail = isUnlocked(d.req), req = (UNLOCKS.find((u) => u.id === d.req) || {}).label || d.req;
      const btn = hired ? '<button class="btn small" disabled>Hired</button>' : !avail ? `<button class="btn small" disabled>Unlock ${req}</button>` : cashBtn(`data-hire="${id}"`, d.cost, S.cash < d.cost);
      const ri = d.look === 'technician' ? 'gear' : { cashier: 'cashier', stocker: 'stocker', buyer: 'box', manager: 'manager', guard: 'siren', greeter: 'happy', promoter: 'megaphone', driver: 'truck', accountant: 'receipt' }[d.role];
      return `<div class="row"><div class="cicon sm">${hasIcon(ri) ? iconHTML(ri) : UI.ICON.staff}</div><div class="rinfo"><b>${d.name}</b><span>${d.desc}</span></div>${btn}</div>`;
    }).join('')}</div><p class="note">Staff keep earning while you are away (25% speed).</p>`;
  };
  const { box } = UI.modal({ title: 'HR: Hire Staff', cls: 'panel', xbtn: true, buttons: [] });
  render(box);
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t || t.disabled || !t.dataset.hire) return;
    const id = t.dataset.hire, d = STAFF[id];
    if (S.cash >= d.cost && !S.staff[id]) { S.cash -= d.cost; S.staff[id] = 1; hireStaff(id); sfx.unlock(); UI.toast(d.name + ' hired!', 'good'); save(); }
    render(box);
  });
}
function openTown(t) {
  S.seenTown = 1;
  const render = (box) => {
    let body = '';
    if (t.id === 'depot') {
      body = `<p class="sub">Bulk boxes, 20% cheaper. Delivered to your storage.</p><div class="grid">${KINDS.filter((k) => !GOODS[k].wing || isUnlocked('wing')).map((k) => {
        const g = GOODS[k]; if (!isUnlocked(k)) return lockedCard(g.name, 'Unlock in store');
        const cost = Math.round(g.buy * 2.4), full = (S.storage[k] || 0) >= STORAGE_CAP;
        return card({ icon: imgIcon(k), title: g.name + ' x15', info: `Stock <em>${S.storage[k] || 0}</em>/${STORAGE_CAP}`, btn: cashBtn(`data-bulk="${k}"`, cost, S.cash < cost || full, full ? 'FULL' : null) });
      }).join('')}</div>`;
    } else if (t.id === 'furniture') {
      body = `<p class="sub">Decor for your store. Each piece helps business.</p><div class="grid">${Object.keys(DECOR).map((id) => {
        const d = DECOR[id], own = S.decor[id];
        return card({ icon: `<div class="emo">${d.pic && hasIcon(d.pic) ? iconHTML(d.pic) : d.icon}</div>`, title: d.name, info: d.desc, btn: own ? '<button class="btn small" disabled>Owned</button>' : cashBtn(`data-decor="${id}"`, d.cost, S.cash < d.cost) });
      }).join('')}</div>`;
    } else if (t.id === 'ads') {
      body = `<p class="sub">Spread the word: more shoppers every minute.</p><div class="rows">${ADS.map((a, i) => {
        const own = S.ads > i, next = S.ads === i;
        return `<div class="row"><div class="rinfo"><b>${a.name}</b><span>${a.desc}</span></div>${own ? '<button class="btn small" disabled>Owned</button>' : next ? cashBtn('data-ad="1"', a.cost, S.cash < a.cost) : '<button class="btn small" disabled>Locked</button>'}</div>`;
      }).join('')}<div class="row"><div class="rinfo"><b>Billboard</b><span>Bigger Rush crowds and +25% Rush bonus</span></div>${S.billboard ? '<button class="btn small" disabled>Owned</button>' : cashBtn('data-bb="1"', 3000, S.cash < 3000)}</div></div>`;
    } else if (t.id === 'cafe') {
      const cost = 60 + 20 * unlockedKinds().length;
      body = `<p class="sub">Coffee for you and your staff.</p><div class="rows">
        <div class="row"><div class="cicon sm">${iconHTML('coffee')}</div><div class="rinfo"><b>Coffee to go</b><span>Everyone moves 40% faster for 90 seconds${boostT > 0 ? ` (${Math.ceil(boostT)}s left)` : ''}</span></div>${cashBtn('data-coffee="1"', cost, S.cash < cost)}</div>
        <div class="row"><div class="cicon sm">${iconHTML('espresso')}</div><div class="rinfo"><b>Espresso machine</b><span>Goes in your HR room: staff +10% speed forever</span></div>${S.espresso ? '<button class="btn small" disabled>Owned</button>' : cashBtn('data-esp="1"', 2500, S.cash < 2500)}</div></div>`;
    } else if (t.id === 'gym') {
      const row = (key, name, desc, list) => { const lvl = S[key], maxed = lvl >= list.length; return `<div class="row"><div class="rinfo"><b>${name}</b><span>${desc} &middot; Lv ${lvl}/${list.length}</span></div>${maxed ? '<button class="btn small" disabled>MAX</button>' : cashBtn(`data-gym="${key}"`, list[lvl], S.cash < list[lvl])}</div>`; };
      body = `<p class="sub">Train up to work faster. Permanent!</p><div class="rows">${row('gymSpeed', 'Cardio class', '+8% move speed', GYM.speed)}${row('gymCarry', 'Weight training', '+3 boxes you can carry', GYM.carry)}</div>`;
    } else if (t.id === 'bank') {
      body = `<p class="sub">Make your money work for you.</p><div class="rows">
        <div class="row"><div class="cicon sm">${iconHTML('gems')}</div><div class="rinfo"><b>Buy gems</b><span>Exchange $5,000 for 3 gems</span></div><button class="btn small buy" data-gems="1" ${S.cash < 5000 ? 'disabled' : ''}>${UI.ICON.cash} 5,000</button></div>
        <div class="row"><div class="cicon sm">${iconHTML('piggy')}</div><div class="rinfo"><b>Savings account</b><span>Earns $4 every second, forever</span></div>${S.savings ? '<button class="btn small" disabled>Open</button>' : cashBtn('data-save="1"', 6000, S.cash < 6000)}</div></div>`;
    }
    box.querySelector('.mbody').innerHTML = (hasIcon(TOWN_ICON[t.id]) ? body.replace('<p class="sub">', '<p class="sub">' + iconHTML(TOWN_ICON[t.id])) : body);
  };
  const { box } = UI.modal({ title: t.title, cls: 'panel shop town', xbtn: true, buttons: [] });
  render(box);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const pay = (c) => { if (S.cash < c) { sfx.error(); return false; } S.cash -= c; UI.bumpCash(); sfx.unlock(); dirty = true; return true; };
    if (b.dataset.bulk) buyGoods(b.dataset.bulk, false, true);
    else if (b.dataset.decor) { const id = b.dataset.decor; if (!S.decor[id] && pay(DECOR[id].cost)) { S.decor[id] = 1; applyUnlockVisuals(true); UI.toast(DECOR[id].name + ' added to your store!', 'good'); } }
    else if (b.dataset.ad) { if (pay(ADS[S.ads].cost)) { S.ads++; UI.toast('More shoppers on the way!', 'good'); } }
    else if (b.dataset.bb) { if (pay(3000)) { S.billboard = 1; UI.toast('Billboard is up!', 'good'); } }
    else if (b.dataset.coffee) { if (pay(60 + 20 * unlockedKinds().length)) { boostT = 90; UI.toast('Coffee boost! +40% speed', 'good'); } }
    else if (b.dataset.esp) { if (pay(2500)) { S.espresso = 1; applyUnlockVisuals(true); UI.toast('Espresso machine installed!', 'good'); } }
    else if (b.dataset.gym) { const key = b.dataset.gym, list = GYM[key === 'gymSpeed' ? 'speed' : 'carry']; if (S[key] < list.length && pay(list[S[key]])) { S[key]++; UI.toast('Training done!', 'good'); } }
    else if (b.dataset.gems) { if (pay(5000)) { S.gems += 3; UI.toast('+3 gems', 'good'); } }
    else if (b.dataset.save) { if (pay(6000)) { S.savings = 1; UI.toast('Savings account opened: +$4/s', 'good'); } }
    save(); render(box);
  });
}
function openSettings() {
  const render = (box) => {
    box.querySelector('.mbody').innerHTML = `
      <div class="row"><div class="cicon sm">${iconHTML('music')}</div><div class="rinfo"><b>Music</b></div><button class="btn small toggle ${S.settings.music ? 'on' : ''}" data-set="music">${S.settings.music ? 'On' : 'Off'}</button></div>
      <div class="row"><div class="cicon sm">${iconHTML(S.settings.sfx ? 'soundOn' : 'soundOff')}</div><div class="rinfo"><b>Sound effects</b></div><button class="btn small toggle ${S.settings.sfx ? 'on' : ''}" data-set="sfx">${S.settings.sfx ? 'On' : 'Off'}</button></div>
      ${TEST_BUILD ? `<div class="row test"><div class="rinfo"><b>Test mode: infinite money</b><span>Only in the test build</span></div><button class="btn small toggle ${testMoney ? 'on' : ''}" data-test="1">${testMoney ? 'On' : 'Off'}</button></div>
      <div class="row test"><div class="rinfo"><b>Test: start Rush now</b></div><button class="btn small" data-rush="1">Go</button></div>
      <div class="row test"><div class="rinfo"><b>Test: reset progress</b></div><button class="btn small ad" data-reset="1">Reset</button></div>` : ''}
      <div class="how"><b>How to play</b><p>Drag anywhere (or WASD / arrow keys) to walk. Pinch, scroll or use + / - to zoom.</p><p>Stand on GET GOODS for 2 seconds to order stock, pick boxes up from the pallets and walk next to a stand to fill it. Stand behind the counter to serve shoppers and walk into the green area to collect money. Drop unwanted boxes in the green recycle bin.</p><p>Upgrade in the Manager room, hire in the HR room, open the East Wing, and cross the street (on the zebra crossing!) to visit the town shops.</p></div>`;
  };
  const { box } = UI.modal({ title: 'Settings', cls: 'panel', xbtn: true, buttons: [] });
  render(box);
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.test) { testMoney = !testMoney; if (!testMoney) S.cash = 500; sfx.click(); render(box); return; }
    if (t.dataset.rush) { if (R.phase === 'calm') { S.tut = Math.max(S.tut, 7); S.rushTimer = 3; } render(box); return; }
    if (t.dataset.reset) { S = defaultState(); SDK.saveData(JSON.stringify(S)).then(() => location.reload()); return; }
    if (!t.dataset.set) return;
    const k = t.dataset.set; S.settings[k] = S.settings[k] ? 0 : 1; setMusicOn(!!S.settings.music); setSfxOn(!!S.settings.sfx); sfx.click(); dirty = true; render(box);
  });
}
function claimGift() {
  lastGift = sessionT; UI.showSide('giftBtn', false);
  const amount = Math.max(100, Math.round(S.incomeRate * 120 / 10) * 10);
  UI.modal({ title: 'Free gift', xbtn: true, body: `<p class="big">${UI.ICON.gift}</p><p>Watch a short ad to get ${UI.ICON.cash} <b>${UI.fmt(amount)}</b>.</p>`,
    buttons: [{ label: 'Get cash', cls: 'ad', ad: true, onClick: async () => { pendingAd = true; const ok = await SDK.requestRewardedAd('free_gift'); pendingAd = false; if (ok) { S.cash += amount; UI.bumpCash(); sfx.coin(); save(); } } }, { label: 'No thanks', cls: 'plain' }] });
}
function offlineEarnings() {
  const n = Object.keys(S.staff).length; if (!S.savedAt || !n) return;
  const secs = clamp((Date.now() - S.savedAt) / 1000, 0, (1 + S.perks.offline) * 3600); if (secs < 60) return;
  const amount = Math.round(S.incomeRate * 0.25 * secs * Math.min(1, n / 2)); if (amount < 20) return;
  UI.modal({ title: 'Welcome back!', closeable: false, body: `<p>Your staff kept ${STORE_NAME} running while you were away.</p><p class="big">${UI.ICON.cash} ${UI.fmt(amount)}</p>`,
    buttons: [{ label: 'Collect x3', cls: 'ad', ad: true, onClick: async () => { pendingAd = true; const ok = await SDK.requestRewardedAd('offline_x3'); pendingAd = false; S.cash += amount * (ok ? 3 : 1); UI.bumpCash(); save(); } }, { label: 'Collect', cls: 'plain', onClick: () => { S.cash += amount; UI.bumpCash(); save(); } }] });
}

// ============================================================ INPUT
const pointers = new Map();
let pinchD = 0, pinchZ = 1;
function setupInput(canvas) {
  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio(); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    if (pointers.size === 2) { joy.active = false; joy.id = -1; UI.joyHide(); const [a, b] = [...pointers.values()]; pinchD = Math.hypot(a.x - b.x, a.y - b.y); pinchZ = S.settings.zoom; return; }
    if (pointers.size > 2 || joy.active) return;
    Object.assign(joy, { active: true, id: e.pointerId, ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 }); UI.joyShow(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinchD > 0) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); setZoom(pinchZ * pinchD / Math.max(20, d)); return; }
    if (!joy.active || e.pointerId !== joy.id) return;
    joy.dx = e.clientX - joy.ox; joy.dy = e.clientY - joy.oy; const m = Math.hypot(joy.dx, joy.dy), k = m > 50 ? 50 / m : 1; UI.joyMove(joy.dx * k, joy.dy * k);
  });
  const end = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinchD = 0; if (e.pointerId !== joy.id) return; joy.active = false; joy.id = -1; joy.dx = joy.dy = 0; UI.joyHide(); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(S.settings.zoom * (1 + clamp(e.deltaY, -100, 100) * 0.0015)); }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    unlockAudio(); if (e.code && e.code !== 'Escape') keys[e.code] = true;
    if (e.code === 'Space' && R.phase === 'rush') useSkill();
    if (e.code === 'Equal' || e.code === 'NumpadAdd') setZoom(S.settings.zoom / 1.15);
    if (e.code === 'Minus' || e.code === 'NumpadSubtract') setZoom(S.settings.zoom * 1.15);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  document.addEventListener('pointerdown', () => unlockAudio(), { capture: true });
  const bind = (id, fn) => document.getElementById(id).addEventListener('click', (e) => { e.stopPropagation(); unlockAudio(); sfx.click(); fn(); });
  bind('btnSettings', openSettings); bind('giftBtn', claimGift); bind('skillBtn', useSkill);
  bind('zoomIn', () => setZoom(S.settings.zoom / 1.2)); bind('zoomOut', () => setZoom(S.settings.zoom * 1.2));
}
// the game can be paused by the platform and by an ad at the same time; it resumes only when both are done
const pauseWhy = new Set();
function pauseGame(why = 'platform') { pauseWhy.add(why); if (paused) return; paused = true; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } pauseAudio(); SDK.gameplayStop(); save(); }
function resumeGame(why = 'platform') { pauseWhy.delete(why); if (!paused || pauseWhy.size) return; paused = false; resumeAudio(); lastT = performance.now(); if (!rafId) rafId = requestAnimationFrame(frame); }
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

export async function boot() {
  UI.setLoading(0.1);
  const canvas = document.getElementById('game');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  camera = new THREE.PerspectiveCamera(30, 1, 1, 500);
  UI.setLoading(0.2); await nextFrame();
  await Promise.all([CH.loadCharacters(), PR.loadProps(), loadIcons(), SDK.init()]);
  UI.applyIcons();
  UI.setLoading(0.45); await nextFrame();
  buildWorld(); buildHands(); buildWalkers();
  UI.setLoading(0.7); await nextFrame();
  const had = applySave(await SDK.loadData());
  UI.setLoading(0.85);
  for (const k of KINDS) setStand(stands[k], S.stands[k] || 0);
  for (const id in checkouts) { checkouts[id].pileVal = S.piles[id] || 0; updatePile(checkouts[id]); }
  gamingSpot.pileVal = S.piles.gaming || 0; updatePile(gamingSpot);
  applyUnlockVisuals(false);
  for (const id in S.staff) if (STAFF[id] && isUnlocked(STAFF[id].req)) hireStaff(id, true);
  player.pos.set(-4, 0, -16.2);
  setMusicOn(!!S.settings.music); setSfxOn(!!S.settings.sfx);
  setYtAudioEnabled(SDK.isAudioEnabled()); SDK.onAudioEnabledChange((on) => setYtAudioEnabled(on));
  SDK.onPause((why) => pauseGame(why)); SDK.onResume((why) => resumeGame(why));
  setupInput(canvas); window.addEventListener('resize', onResize); onResize();
  camTarget.set(player.pos.x, 0, player.pos.z); updateCamera(1);
  UI.setCash(S.cash, true); UI.setGems(S.gems);
  ticker.update(0);
  renderer.compile(scene, camera); renderer.render(scene, camera);
  if (TEST_BUILD) UI.toast('TEST BUILD: infinite money (Settings to turn off)', 'good');
  UI.setLoading(1); await nextFrame(); UI.hideLoading();
  SDK.gameReady();
  if (had) offlineEarnings();
  lastT = performance.now(); rafId = requestAnimationFrame(frame);
  window.__dm = { claimGift, SDK, doUnlock, hireStaff, spawnShopper, attachCart, stations: STATIONS, V, S: () => S, R, shoppers, staffList, walkers, cars, player, stands, checkouts, updatePile, refreshMat, save, setZoom, nav, solids: () => solids, lights };
}
