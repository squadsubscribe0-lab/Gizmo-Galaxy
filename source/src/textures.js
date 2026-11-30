// Canvas-drawn textures in the reference's flat, soft style.
import * as THREE from 'three';

const FONT = '900 {s}px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
export const font = (s) => FONT.replace('{s}', s);
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// Product icon drawn at (cx, cy) with size s.
import { hasIcon, drawAtlas } from './icons.js';
export function drawIcon(g, kind, cx, cy, s) {
  if (hasIcon(kind)) { drawAtlas(g, kind, cx, cy, s * 1.2); return; }
  g.save(); g.translate(cx, cy); g.scale(s / 100, s / 100); g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.25)';
  switch (kind) {
    case 'headphones':
      g.lineWidth = 12; g.strokeStyle = '#3a3d4e'; g.beginPath(); g.arc(0, 4, 34, Math.PI, 0); g.stroke();
      g.fillStyle = '#e8332a'; rr(g, -46, 0, 22, 40, 10); g.fill(); rr(g, 24, 0, 22, 40, 10); g.fill(); break;
    case 'phone':
      g.fillStyle = '#c9cfdc'; rr(g, -24, -42, 48, 84, 10); g.fill(); g.fillStyle = '#3a6fd8'; rr(g, -18, -34, 36, 64, 5); g.fill();
      g.fillStyle = '#a8e2ff'; g.fillRect(-12, -26, 14, 10); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 36, 4, 0, 7); g.fill(); break;
    case 'gamepad':
      g.fillStyle = '#3a3d4e'; rr(g, -42, -16, 84, 36, 18); g.fill(); g.beginPath(); g.arc(-30, 14, 16, 0, 7); g.arc(30, 14, 16, 0, 7); g.fill();
      g.fillStyle = '#e8332a'; g.beginPath(); g.arc(22, -2, 6, 0, 7); g.fill(); g.fillStyle = '#ffcf3a'; g.beginPath(); g.arc(32, 6, 6, 0, 7); g.fill();
      g.fillStyle = '#c9cfdc'; g.fillRect(-34, -4, 22, 7); g.fillRect(-26, -12, 7, 22); break;
    case 'speaker':
      g.fillStyle = '#2fb3a5'; rr(g, -28, -42, 56, 84, 12); g.fill(); g.fillStyle = '#3a3d4e'; g.beginPath(); g.arc(0, 12, 18, 0, 7); g.fill();
      g.beginPath(); g.arc(0, -24, 10, 0, 7); g.fill(); g.fillStyle = '#8f95a8'; g.beginPath(); g.arc(0, 12, 7, 0, 7); g.fill(); break;
    case 'laptop':
      g.fillStyle = '#c9cfdc'; rr(g, -36, -36, 72, 48, 6); g.fill(); g.fillStyle = '#3a6fd8'; g.fillRect(-30, -30, 60, 36);
      g.fillStyle = '#9aa0b4'; g.beginPath(); g.moveTo(-46, 16); g.lineTo(46, 16); g.lineTo(40, 26); g.lineTo(-40, 26); g.closePath(); g.fill(); break;
    case 'tv':
      g.fillStyle = '#23232b'; rr(g, -46, -32, 92, 58, 6); g.fill(); g.fillStyle = '#3a6fd8'; g.fillRect(-40, -26, 80, 46);
      g.fillStyle = '#a8e2ff'; g.fillRect(6, -18, 22, 10); g.fillStyle = '#8f95a8'; g.fillRect(-4, 26, 8, 10); g.fillRect(-20, 34, 40, 6); break;
    case 'vr':
      g.fillStyle = '#f4f4f4'; rr(g, -42, -22, 84, 44, 18); g.fill(); g.fillStyle = '#23232b'; rr(g, -34, -14, 68, 28, 12); g.fill();
      g.fillStyle = '#3fd0e0'; g.beginPath(); g.arc(-14, 0, 7, 0, 7); g.arc(14, 0, 7, 0, 7); g.fill();
      g.strokeStyle = '#3a3d4e'; g.lineWidth = 7; g.beginPath(); g.moveTo(-42, -4); g.lineTo(-48, -14); g.moveTo(42, -4); g.lineTo(48, -14); g.stroke(); break;
    case 'console':
      g.fillStyle = '#f4f4f4'; rr(g, -24, -44, 48, 88, 14); g.fill(); g.fillStyle = '#23232b'; rr(g, -9, -42, 18, 84, 6); g.fill();
      g.fillStyle = '#3fd0e0'; g.beginPath(); g.arc(0, -28, 3, 0, 7); g.fill(); break;
    case 'drone':
      g.strokeStyle = '#8f95a8'; g.lineWidth = 7; g.beginPath(); g.moveTo(-32, -32); g.lineTo(32, 32); g.moveTo(32, -32); g.lineTo(-32, 32); g.stroke();
      g.fillStyle = '#3a3d4e'; rr(g, -16, -16, 32, 32, 8); g.fill();
      g.fillStyle = 'rgba(160,210,255,.85)'; for (const [x, y] of [[-34, -34], [34, -34], [-34, 34], [34, 34]]) { g.beginPath(); g.ellipse(x, y, 18, 7, 0.6, 0, 7); g.fill(); } break;
    case 'camera':
      g.fillStyle = '#23232b'; rr(g, -42, -24, 84, 54, 10); g.fill(); rr(g, -26, -34, 26, 14, 4); g.fill();
      g.fillStyle = '#5d6070'; g.beginPath(); g.arc(4, 4, 20, 0, 7); g.fill(); g.fillStyle = '#3a6fd8'; g.beginPath(); g.arc(4, 4, 12, 0, 7); g.fill();
      g.fillStyle = '#e8332a'; g.beginPath(); g.arc(30, -14, 5, 0, 7); g.fill(); break;
    case 'watch':
      g.fillStyle = '#ff8fb0'; rr(g, -12, -46, 24, 92, 8); g.fill(); g.fillStyle = '#3a3d4e'; rr(g, -26, -26, 52, 52, 14); g.fill();
      g.fillStyle = '#3a6fd8'; rr(g, -19, -19, 38, 38, 9); g.fill(); g.fillStyle = '#fff'; g.font = font(18); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('12:30', 0, 1); break;
  }
  g.restore();
}
export function iconDataURL(kind, size = 64) { const c = canvas(size, size); drawIcon(c.getContext('2d'), kind, size / 2, size / 2, size * 0.8); return c.toDataURL(); }

// Round white sign disc for stand poles.
export function discTexture(kind) {
  const c = canvas(128, 128); const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
  drawIcon(g, kind, 64, 66, 84); return tex(c);
}
// Dark framed wall sign above each storage mat.
export function wallSignTexture(kind) {
  const c = canvas(160, 128); const g = c.getContext('2d');
  g.fillStyle = '#4b4f60'; rr(g, 0, 0, 160, 128, 14); g.fill();
  g.fillStyle = '#6a6f84'; rr(g, 8, 8, 144, 112, 10); g.fill();
  g.fillStyle = '#9aa0b4'; for (const [x, y] of [[16, 16], [144, 16], [16, 112], [144, 112]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  drawIcon(g, kind, 80, 66, 80); return tex(c);
}
// Terracotta storage mat with dashed orange border.
export function matTexture(locked = false, kind = null) {
  const c = canvas(256, 206); const g = c.getContext('2d');
  g.fillStyle = locked ? '#7d8596' : '#c9877a'; rr(g, 6, 6, 244, 194, 18); g.fill();
  if (!locked) { g.setLineDash([22, 14]); g.lineWidth = 10; g.strokeStyle = '#ffa53a'; rr(g, 6, 6, 244, 194, 18); g.stroke(); g.setLineDash([]); }
  else {
    g.fillStyle = '#5d6476'; rr(g, 6, 6, 244, 194, 18); g.fill();
    g.strokeStyle = '#9aa3b6'; g.lineWidth = 12; g.beginPath(); g.arc(128, 86, 28, Math.PI, 0); g.stroke();
    g.fillStyle = '#9aa3b6'; rr(g, 88, 86, 80, 62, 10); g.fill(); g.fillStyle = '#5d6476'; g.beginPath(); g.arc(128, 112, 9, 0, 7); g.fill();
  }
  if (kind) { g.fillStyle = '#fff'; g.beginPath(); g.arc(214, 166, 30, 0, 7); g.fill(); drawIcon(g, kind, 214, 166, 44); }
  return tex(c);
}
// "GET GOODS" mat with an open supply box.
export function getGoodsTexture() {
  const c = canvas(320, 192); const g = c.getContext('2d');
  g.fillStyle = '#c9877a'; rr(g, 4, 4, 312, 184, 26); g.fill();
  g.lineWidth = 6; g.strokeStyle = '#b06f62'; rr(g, 14, 14, 292, 164, 20); g.stroke();
  // open cardboard box with goods
  g.fillStyle = '#d99a52'; g.beginPath(); g.moveTo(40, 80); g.lineTo(140, 80); g.lineTo(130, 140); g.lineTo(50, 140); g.closePath(); g.fill();
  g.fillStyle = '#f0b96a'; g.beginPath(); g.moveTo(40, 80); g.lineTo(20, 58); g.lineTo(80, 62); g.lineTo(90, 80); g.fill(); g.beginPath(); g.moveTo(140, 80); g.lineTo(160, 56); g.lineTo(104, 62); g.lineTo(94, 80); g.fill();
  if (hasIcon('truck')) { g.fillStyle = '#c9877a'; g.fillRect(20, 30, 160, 140); drawAtlas(g, 'truck', 96, 96, 140); } else { drawIcon(g, 'phone', 70, 70, 34); drawIcon(g, 'headphones', 108, 64, 34); drawIcon(g, 'gamepad', 92, 78, 30); }
  g.fillStyle = '#8ee07a'; g.fillRect(78, 150, 26, 8); g.fillRect(87, 141, 8, 26);
  g.fillStyle = '#fff'; g.font = font(44); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('GET', 236, 70); g.fillText('GOODS', 228, 122);
  return tex(c);
}
// Dashed green "COLLECT MONEY" area.
export function moneyAreaTexture() {
  const c = canvas(256, 256); const g = c.getContext('2d');
  g.fillStyle = 'rgba(134,214,94,0.28)'; rr(g, 8, 8, 240, 240, 26); g.fill();
  g.setLineDash([24, 14]); g.lineWidth = 10; g.strokeStyle = '#5aae3e'; rr(g, 8, 8, 240, 240, 26); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#5aae3e'; g.font = font(38); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('COLLECT', 128, 108); g.fillText('MONEY', 128, 152);
  return tex(c);
}
// Cashier spot: rounded outline with a person.
export function spotTexture(color = '#ffffff') {
  const c = canvas(128, 128); const g = c.getContext('2d');
  g.strokeStyle = color; g.lineWidth = 9; rr(g, 8, 8, 112, 112, 24); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.25)'; rr(g, 8, 8, 112, 112, 24); g.fill();
  g.fillStyle = color; g.beginPath(); g.arc(64, 48, 16, 0, 7); g.fill(); rr(g, 38, 68, 52, 32, 14); g.fill();
  return tex(c);
}
// Shopper badge: white pill, blue border, icon + "k/n".
export function badgeTexture(kind, k, n, mood = 'ok') {
  const c = canvas(160, 80); const g = c.getContext('2d');
  const border = mood === 'angry' ? '#e8332a' : mood === 'meh' ? '#f0a020' : '#3f7fe0';
  g.fillStyle = border; rr(g, 2, 2, 156, 76, 18); g.fill();
  g.fillStyle = '#fff'; rr(g, 8, 8, 144, 64, 13); g.fill();
  drawIcon(g, kind, 44, 40, 44);
  g.fillStyle = '#2c3e75'; g.font = font(36); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k + '/' + n, 106, 42);
  return tex(c);
}
export function faceTexture(mood) {
  const c = canvas(128, 128); const g = c.getContext('2d');
  const fk = { happy: 'happy', meh: 'meh', angry: 'angry' }[mood];
  if (hasIcon(fk)) { drawAtlas(g, fk, 64, 64, 124); return tex(c); }
  const col = { happy: '#5fc85a', meh: '#ffcf3a', angry: '#e8332a' }[mood];
  g.fillStyle = col; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke();
  g.fillStyle = '#2a2a33'; g.beginPath(); g.arc(44, 54, 7, 0, 7); g.arc(84, 54, 7, 0, 7); g.fill();
  g.lineWidth = 7; g.strokeStyle = '#2a2a33'; g.beginPath();
  if (mood === 'happy') g.arc(64, 70, 24, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === 'meh') { g.moveTo(42, 88); g.lineTo(86, 88); }
  else { g.arc(64, 100, 22, 1.15 * Math.PI, 1.85 * Math.PI); g.moveTo(30, 34); g.lineTo(54, 44); g.moveTo(98, 34); g.lineTo(74, 44); }
  g.stroke(); return tex(c);
}
// Price sign for locked zones.
export function signTexture(label, price) {
  const c = canvas(256, 128); const g = c.getContext('2d');
  g.fillStyle = '#2c3e75'; rr(g, 4, 4, 248, 120, 26); g.fill();
  g.fillStyle = '#fff'; rr(g, 12, 12, 232, 104, 20); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#2c3e75'; g.font = font(32); g.fillText(label, 128, 42);
  g.fillStyle = '#3e9a45'; g.font = font(42); g.fillText(price, 128, 88);
  return tex(c);
}
export function dashedPadTexture() {
  const c = canvas(256, 256); const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.35)'; rr(g, 12, 12, 232, 232, 40); g.fill();
  g.setLineDash([22, 14]); g.lineWidth = 12; g.strokeStyle = '#ffffff'; rr(g, 12, 12, 232, 232, 40); g.stroke();
  g.setLineDash([]); g.fillStyle = '#5aae3e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(120); g.fillText('$', 128, 136);
  return tex(c);
}
export function labelTexture(text, color = '#ffffff', stroke = '#2c3e75') {
  const c = canvas(256, 96); const g = c.getContext('2d');
  let fs = 64; g.font = font(fs); while (g.measureText(text).width > 226 && fs > 20) { fs -= 2; g.font = font(fs); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = stroke; g.strokeText(text, 128, 50); g.fillStyle = color; g.fillText(text, 128, 50);
  return tex(c);
}
export function bannerTexture(text, bg = '#e8332a', fg = '#fff') {
  const c = canvas(512, 128); const g = c.getContext('2d');
  g.fillStyle = bg; rr(g, 4, 4, 504, 120, 20); g.fill();
  let fs = 78; g.font = font(fs); while (g.measureText(text).width > 470 && fs > 20) { fs -= 2; g.font = font(fs); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68);
  return tex(c);
}
export function floorTexture(kind) {
  const c = canvas(128, 128); const g = c.getContext('2d');
  if (kind === 'shop') {
    g.fillStyle = '#d9e9f0'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#cbdfe8'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
    g.strokeStyle = '#bcd2de'; g.lineWidth = 3; for (const [x, y] of [[0, 0], [64, 0], [0, 64], [64, 64]]) g.strokeRect(x + 1, y + 1, 62, 62);
  } else if (kind === 'storage') {
    g.fillStyle = '#c3cfdd'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#aab8cb'; g.lineWidth = 4; for (let i = 0; i <= 128; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
  } else if (kind === 'office') {
    g.fillStyle = '#d9a274'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#c48a5c'; g.lineWidth = 4;
    for (let y = 0; y < 128; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); const o = (y / 32) % 2 ? 40 : 96; g.beginPath(); g.moveTo(o, y); g.lineTo(o, y + 32); g.stroke(); }
  } else if (kind === 'paving') {
    g.fillStyle = '#e4e2dc'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#cfcbc2'; g.lineWidth = 4;
    for (let y = 0; y <= 128; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
    for (const [x, y] of [[0, 0], [64, 0], [32, 64], [96, 64]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- v6 surfaces
function noise(g, w, h, n, cols, size = [1, 3]) { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const r = size[0] + Math.random() * (size[1] - size[0]); g.fillRect(Math.random() * w, Math.random() * h, r, r); } }
export function surfaceTexture(kind) {
  const c = canvas(256, 256), g = c.getContext('2d');
  if (kind === 'terrazzo') {
    g.fillStyle = '#e4eef7'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#d6e3f0'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
    noise(g, 256, 256, 260, ['#c7d4e6', '#f5f9ff', '#cbbcf0', '#bfe6ec'], [1.5, 4]);
    g.strokeStyle = '#c3d1e2'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 125, 125); g.strokeRect(129.5, 1.5, 125, 125); g.strokeRect(1.5, 129.5, 125, 125); g.strokeRect(129.5, 129.5, 125, 125);
  } else if (kind === 'concrete') {
    g.fillStyle = '#b9c2cf'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 500, ['#aab4c2', '#c6ced9', '#a3adbb'], [1, 3]);
    g.strokeStyle = '#a2acba'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 253);
  } else if (kind === 'construction') {
    g.fillStyle = '#9aa1ad'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 600, ['#8a919d', '#a9b0bb', '#7e8591'], [1, 4]);
  } else if (kind === 'grass') {
    g.fillStyle = '#86c962'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 700, ['#7cbf58', '#93d26e', '#74b552', '#9bd877'], [2, 6]);
  } else if (kind === 'asphalt') {
    g.fillStyle = '#5f6474'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 900, ['#585d6c', '#676c7c', '#53586a'], [1, 3]);
  } else if (kind === 'wallpaper') {
    g.fillStyle = '#efe9ff'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#e3dafc'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 256);
    g.fillStyle = '#c9b8f5'; for (let y = 16; y < 256; y += 64) for (let x = 7; x < 256; x += 64) { star(g, x, y, 5); star(g, x + 32, y + 32, 4); }
  } else if (kind === 'wing') {
    g.fillStyle = '#e9f3f2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d4ebe8'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
    noise(g, 256, 256, 200, ['#c2e2dd', '#f8fffe', '#bfe6ec'], [1.5, 4]);
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr2 = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fill(); }

// shop name board: GIZMO GALAXY
export function storeSignTexture(name = 'GIZMO GALAXY', sub = 'BLACK FRIDAY DEALS') {
  const c = canvas(1024, 216), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, '#2b1b6e'); gr.addColorStop(0.5, '#4a2fb8'); gr.addColorStop(1, '#2b1b6e');
  g.fillStyle = gr; rr(g, 0, 0, 1024, 216, 40); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 40; i++) { star(g, Math.random() * 1024, Math.random() * 216, 2 + Math.random() * 4); }
  // planet logo
  g.save(); g.translate(120, 108); g.fillStyle = '#ffcf3a'; g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fill();
  g.fillStyle = '#ff8a2e'; g.beginPath(); g.arc(-14, -16, 12, 0, 7); g.arc(18, 12, 9, 0, 7); g.fill();
  g.strokeStyle = '#2ee6d6'; g.lineWidth = 12; g.beginPath(); g.ellipse(0, 4, 92, 24, -0.25, 0, Math.PI * 2); g.stroke(); g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 128; g.font = font(fs); while (g.measureText(name).width > 760) { fs -= 4; g.font = font(fs); }
  g.lineWidth = 18; g.strokeStyle = '#1a0f4a'; g.strokeText(name, 600, 92);
  const tg = g.createLinearGradient(0, 30, 0, 150); tg.addColorStop(0, '#fff7b0'); tg.addColorStop(1, '#ffc21a'); g.fillStyle = tg; g.fillText(name, 600, 92);
  g.font = font(40); g.fillStyle = '#2ee6d6'; g.fillText(sub, 600, 178);
  return tex(c);
}
export function posterTexture(title, sub, bg, fg = '#ffffff', kind = null) {
  const c = canvas(256, 320), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(Math.random() * 256, Math.random() * 320, 10 + Math.random() * 30, 0, 7); g.fill(); }
  if (kind) { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 70, 0, 7); g.fill(); drawIcon(g, kind, 128, 128, 100); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 60; g.font = font(fs); while (g.measureText(title).width > 230) { fs -= 3; g.font = font(fs); }
  g.fillText(title, 128, kind ? 238 : 140); g.font = font(28); g.fillText(sub, 128, kind ? 286 : 210);
  return tex(c);
}
// scrolling ticker for wall TVs; call update(t) to animate
export function tickerTexture() {
  const c = canvas(512, 288), g = c.getContext('2d'), t = tex(c);
  const msg = '  BLACK FRIDAY  ★  UP TO 70% OFF  ★  GIZMO GALAXY  ★  NEW VR HEADSETS  ★ ';
  return { tex: t, update(time) {
    const hue = (time * 40) % 360;
    const gr = g.createLinearGradient(0, 0, 512, 288); gr.addColorStop(0, `hsl(${hue},70%,45%)`); gr.addColorStop(1, `hsl(${(hue + 60) % 360},75%,35%)`);
    g.fillStyle = gr; g.fillRect(0, 0, 512, 288);
    g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((i * 97 + time * 60) % 600 - 40, 60 + (i * 53) % 160, 30, 0, 7); g.fill(); }
    g.fillStyle = '#ffcf3a'; g.font = font(96); g.textAlign = 'center'; g.textBaseline = 'middle';
    const pulse = 1 + Math.sin(time * 4) * 0.05; g.save(); g.translate(256, 112); g.scale(pulse, pulse); g.fillText('-70%', 0, 0); g.restore();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 214, 512, 74);
    g.fillStyle = '#fff'; g.font = font(40); g.textAlign = 'left';
    g.font = font(40); const w = g.measureText(msg).width, x = -((time * 120) % w);
    g.fillText(msg, x, 252); g.fillText(msg, x + w, 252);
    t.needsUpdate = true;
  } };
}
export function recycleTexture() {
  const c = canvas(256, 256), g = c.getContext('2d');
  g.fillStyle = 'rgba(95,200,90,0.3)'; rr(g, 8, 8, 240, 240, 30); g.fill();
  g.setLineDash([22, 14]); g.lineWidth = 10; g.strokeStyle = '#3e9a45'; rr(g, 8, 8, 240, 240, 30); g.stroke(); g.setLineDash([]);
  if (hasIcon('recycle')) { drawAtlas(g, 'recycle', 128, 108, 140); } else
  for (let i = 0; i < 3; i++) { g.strokeStyle = '#3e9a45'; g.lineWidth = 14; g.lineCap = 'round'; g.save(); g.translate(128, 112); g.rotate(i * 2.094); g.beginPath(); g.arc(0, 0, 50, -0.9, 0.5); g.stroke(); g.beginPath(); g.moveTo(Math.cos(0.5) * 50, Math.sin(0.5) * 50); g.lineTo(Math.cos(0.5) * 50 - 6, Math.sin(0.5) * 50 - 22); g.moveTo(Math.cos(0.5) * 50, Math.sin(0.5) * 50); g.lineTo(Math.cos(0.5) * 50 - 22, Math.sin(0.5) * 50 + 6); g.stroke(); g.restore(); }
  g.fillStyle = '#3e9a45'; g.font = font(34); g.textAlign = 'center'; g.fillText('RECYCLE', 128, 222);
  return tex(c);
}
export function crosswalkTexture() {
  const c = canvas(128, 256), g = c.getContext('2d'); g.clearRect(0, 0, 128, 256);
  g.fillStyle = 'rgba(255,255,255,0.92)'; for (let y = 8; y < 256; y += 40) g.fillRect(8, y, 112, 22);
  return tex(c);
}

export function iconTexture(n, size = 128) { const c = canvas(size, size); drawAtlas(c.getContext('2d'), n, size / 2, size / 2, size); return tex(c); }
