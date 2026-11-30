// Hand-made icon atlas (two 6x6 AI sheets, sliced to 128px cells). Loaded once at boot.
import { ATLAS, ICON_IDX, ICON_SIZE, ICON_COLS } from './iconAtlas.js';
let img = null;
const urls = {};
export function loadIcons() {
  return new Promise((res) => { const i = new Image(); i.onload = () => { img = i; res(true); }; i.onerror = () => res(false); i.src = ATLAS; });
}
export const hasIcon = (n) => !!img && n in ICON_IDX;
export function drawAtlas(g, n, cx, cy, s) {
  const i = ICON_IDX[n], sx = (i % ICON_COLS) * ICON_SIZE, sy = Math.floor(i / ICON_COLS) * ICON_SIZE;
  g.drawImage(img, sx, sy, ICON_SIZE, ICON_SIZE, cx - s / 2, cy - s / 2, s, s);
}
export function iconURL(n) {
  if (urls[n]) return urls[n];
  if (!hasIcon(n)) return '';
  const c = document.createElement('canvas'); c.width = c.height = ICON_SIZE;
  drawAtlas(c.getContext('2d'), n, ICON_SIZE / 2, ICON_SIZE / 2, ICON_SIZE);
  return (urls[n] = c.toDataURL());
}
export const iconHTML = (n, cls = 'ic') => `<img class="${cls} pic" src="${iconURL(n)}" alt="" draggable="false">`;
