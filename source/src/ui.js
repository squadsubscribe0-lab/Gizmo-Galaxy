// HTML overlay UI: crisp text at any resolution (Design req. 3.1.1).
import { sfx } from './audio.js';
import { hasIcon, iconHTML } from './icons.js';

const $ = (id) => document.getElementById(id);
export const fmt = (n) => {
  n = Math.floor(n);
  if (n < 10000) return n.toLocaleString('en-US');
  if (n < 1e6) return (n / 1000).toFixed(n < 1e5 ? 1 : 0).replace(/\.0$/, '') + 'K';
  return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
};

export const ICON = {
  gem: '<svg viewBox="0 0 24 24" class="ic"><path d="M6 3h12l4 6-10 12L2 9z" fill="#3fb6ff"/><path d="M2 9h20L12 21z" fill="#1f8fe0"/><path d="M6 3l2 6h8l2-6z" fill="#8fd8ff"/></svg>',
  cash: '<svg viewBox="0 0 24 24" class="ic"><rect x="1" y="5" width="22" height="14" rx="3" fill="#6cc84a"/><rect x="3" y="7" width="18" height="10" rx="2" fill="#4fae3a"/><circle cx="12" cy="12" r="3.2" fill="#b8f09a"/></svg>',
  lock: '<svg viewBox="0 0 24 24" class="ic"><rect x="4" y="10" width="16" height="12" rx="3" fill="#8a7f9c"/><path d="M8 10V7a4 4 0 018 0v3" stroke="#8a7f9c" stroke-width="3" fill="none"/></svg>',
  coin: '<svg viewBox="0 0 24 24" class="ic"><circle cx="12" cy="12" r="10" fill="#ffcf3a" stroke="#c98a10" stroke-width="2"/><text x="12" y="16.5" text-anchor="middle" font-size="13" font-weight="900" fill="#a86a00" font-family="system-ui,Arial">$</text></svg>',
  star: '<svg viewBox="0 0 24 24" class="ic"><path d="M12 2l2.9 6.5 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.7z" fill="#ffcf3a" stroke="#c98a10" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  starGrey: '<svg viewBox="0 0 24 24" class="ic"><path d="M12 2l2.9 6.5 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.7z" fill="#555a6b" stroke="#3a3d4a" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" class="ic sm"><rect x="1" y="4" width="22" height="16" rx="4" fill="#fff"/><path d="M10 8.5v7l6-3.5z" fill="#e8413c"/></svg>',
  up: '<svg viewBox="0 0 24 24" class="ic"><path d="M12 3l8 9h-5v9H9v-9H4z" fill="#fff"/></svg>',
  staff: '<svg viewBox="0 0 24 24" class="ic"><circle cx="12" cy="7" r="4.5" fill="#fff"/><path d="M3 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5z" fill="#fff"/></svg>',
  gear: '<svg viewBox="0 0 24 24" class="ic"><path fill="#fff" d="M19.4 13a7.8 7.8 0 000-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 00-1.7-1L15 3.3h-4l-.4 2.6a7.6 7.6 0 00-1.7 1l-2.5-1-2 3.5L6.6 11a7.8 7.8 0 000 2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 001.7 1l.4 2.6h4l.4-2.6a7.6 7.6 0 001.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z" transform="translate(-1 0)"/></svg>',
  gift: '<svg viewBox="0 0 24 24" class="ic"><rect x="3" y="9" width="18" height="12" rx="2" fill="#e8413c"/><rect x="2" y="7" width="20" height="4" rx="1.5" fill="#ff6b5e"/><rect x="10.5" y="7" width="3" height="14" fill="#ffcf3a"/><path d="M12 7C10 3 6 3 7 6s5 1 5 1zm0 0c2-4 6-4 5-1s-5 1-5 1z" fill="#ffcf3a"/></svg>',
  megaphone: '<svg viewBox="0 0 24 24" class="ic"><path d="M3 10v4h3l9 5V5L6 10z" fill="#fff"/><path d="M17 9a4 4 0 010 6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
};

// swap the SVG placeholders for the painted icon set once it has loaded
export function applyIcons() {
  const map = { gem: 'gem', cash: 'cash', lock: 'lock', coin: 'coin', star: 'star', starGrey: 'starGrey', play: 'play', up: 'up', staff: 'worker', gear: 'gear', gift: 'gift', megaphone: 'megaphone' };
  for (const k in map) if (hasIcon(map[k])) ICON[k] = iconHTML(map[k], k === 'play' ? 'ic sm' : 'ic');
  const swap = (sel, n, cls = 'ic') => { const el = document.querySelector(sel); if (el && hasIcon(n)) el.outerHTML = iconHTML(n, cls); };
  swap('#gemPill svg', 'gem'); swap('#cashPill svg', 'cash'); swap('#giftBtn svg', 'gift'); swap('#btnSettings svg', 'gear');
  swap('#skillBtn svg', 'megaphone'); swap('#doubleBtn svg', 'play', 'ic sm');
  const zi = $('zoomIn'), zo = $('zoomOut'); if (hasIcon('zoomIn')) { zi.innerHTML = iconHTML('zoomIn'); zo.innerHTML = iconHTML('zoomOut'); }
  const bp = $('boostPill'); if (bp && hasIcon('coffee')) bp.firstChild.replaceWith(document.createRange().createContextualFragment(iconHTML('coffee')));
  document.body.classList.add('painted');
}

// ---------- HUD ----------
let shownCash = 0;
export function setCash(v, instant = false) {
  if (instant) shownCash = v;
  else shownCash += (v - shownCash) * 0.18 + Math.sign(v - shownCash) * 0.5;
  if (Math.abs(v - shownCash) < 1) shownCash = v;
  $('cashVal').textContent = fmt(shownCash);
}
export function bumpCash() { const e = $('cashPill'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
export function setGems(v) { $('gemVal').textContent = fmt(v); }
export function setLevel(lv, frac) { $('lvlNum').textContent = 'Lv ' + lv; $('lvlFill').style.width = Math.round(frac * 100) + '%'; }
let boostShown = -1;
export function setBoost(t) { const s = Math.ceil(t); if (s === boostShown) return; boostShown = s; $('boostPill').classList.toggle('hidden', t <= 0); $('boostVal').textContent = s + 's'; }

export function setRushTimer(sec, show = true) {
  $('rushPill').classList.toggle('hidden', !show); $('chaosWrap').classList.add('hidden');
  const t = Math.max(0, Math.ceil(sec));
  $('rushTime').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  $('rushPill').classList.toggle('warn', sec <= 10);
}
export function setChaos(frac, secLeft) {
  $('rushPill').classList.add('hidden'); $('chaosWrap').classList.remove('hidden');
  $('chaosFill').style.width = Math.min(100, frac * 100) + '%';
  $('chaosWrap').classList.toggle('danger', frac > 0.7);
  $('chaosTime').textContent = Math.max(0, Math.ceil(secLeft)) + 's';
}

export function showSide(id, on) { $(id).classList.toggle('hidden', !on); }
export function pulse(id, on) { $(id).classList.toggle('pulse', on); }

export function setSkill(visible, cdFrac, active) {
  const b = $('skillBtn');
  b.classList.toggle('hidden', !visible);
  b.classList.toggle('ready', cdFrac >= 1 && !active);
  b.style.setProperty('--cd', (cdFrac * 360).toFixed(0) + 'deg');
}

export function hint(text) {
  const h = $('hint');
  if (!text) { h.classList.add('hidden'); return; }
  h.textContent = text; h.classList.remove('hidden');
}

export function toast(text, cls = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + cls; t.innerHTML = text;
  $('toasts').appendChild(t);
  setTimeout(() => t.remove(), 1900);
}

export function bigBanner(text, cls = '') {
  const b = $('bigBanner');
  b.className = 'bigBanner show ' + cls; b.textContent = text;
  clearTimeout(bigBanner._t);
  bigBanner._t = setTimeout(() => { b.className = 'bigBanner'; }, 1700);
}

export function flash(color = 'rgba(255,255,255,0.6)') {
  const f = $('flash'); f.style.background = color; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
}
export function vignette(on) { $('vignette').classList.toggle('on', on); }

// ---------- modals ----------
const stack = [];
export function anyModal() { return stack.length > 0; }

export function modal({ title, body = '', buttons = [], closeable = true, cls = '', onClose, xbtn = false }) {
  const back = document.createElement('div');
  back.className = 'modalBack';
  const box = document.createElement('div');
  box.className = 'modal ' + cls;
  box.innerHTML = (title ? `<h2>${title}</h2>` : '') + `<div class="mbody">${body}</div><div class="mbtns"></div>`;
  back.appendChild(box);
  const entry = { back, box, closeable, onClose };
  const close = () => {
    const i = stack.indexOf(entry); if (i < 0) return;
    stack.splice(i, 1); back.classList.add('out');
    setTimeout(() => back.remove(), 160);
    if (onClose) onClose();
  };
  entry.close = close;
  if (xbtn) { const x = document.createElement('button'); x.className = 'closeX'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '&times;'; x.addEventListener('click', (e) => { e.stopPropagation(); sfx.click(); close(); }); box.appendChild(x); }
  const bw = box.querySelector('.mbtns');
  for (const b of buttons) {
    const btn = document.createElement('button');
    btn.className = 'btn ' + (b.cls || '');
    btn.innerHTML = (b.ad ? ICON.play + ' ' : '') + b.label;
    btn.addEventListener('click', async (e) => {
      e.stopPropagation(); sfx.click();
      if (btn.disabled) return;
      btn.disabled = true;
      const keep = await b.onClick?.(close, btn);
      if (keep === true) btn.disabled = false; else close();
    });
    bw.appendChild(btn);
  }
  if (closeable) back.addEventListener('pointerdown', (e) => { if (e.target === back) close(); });
  $('modals').appendChild(back);
  stack.push(entry);
  return { close, box };
}

// Esc closes the top dialog (Design 2.6). We never call preventDefault on Esc (Design 2.7).
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && stack.length) {
    const top = stack[stack.length - 1];
    if (top.closeable) top.close();
  }
});

// ---------- joystick ----------
export function joyShow(x, y) { const j = $('joy'); j.style.left = x + 'px'; j.style.top = y + 'px'; j.classList.add('on'); }
export function joyMove(dx, dy) { $('joyKnob').style.transform = `translate(${dx}px, ${dy}px)`; }
export function joyHide() { $('joy').classList.remove('on'); joyMove(0, 0); }

export function setLoading(frac) { const b = $('loadBar'); if (b) b.style.width = Math.round(frac * 100) + '%'; }
export function hideLoading() { const l = $('loading'); if (l) { l.classList.add('done'); setTimeout(() => l.remove(), 400); } }
