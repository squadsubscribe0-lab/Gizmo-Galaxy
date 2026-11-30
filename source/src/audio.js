// All sound is synthesised with Web Audio: no audio files, no licensing issues.
// Respects the YouTube mute state (master gain 0) and in-game music/SFX toggles.

let ctx = null;
let master, sfxBus, musicBus, calmGain, rushGain;
let ytEnabled = true;
let musicOn = true;
let sfxOn = true;
let paused = false;
let musicTimer = null;
let nextNoteTime = 0;
let step = 0;
let rushMode = false;

export function setYtAudioEnabled(v) { ytEnabled = v; applyMaster(); }
export function setMusicOn(v) { musicOn = v; if (musicBus) musicBus.gain.value = v ? 0.5 : 0; }
export function setSfxOn(v) { sfxOn = v; if (sfxBus) sfxBus.gain.value = v ? 0.9 : 0; }

function applyMaster() {
  if (!master) return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.value = ytEnabled ? 0.8 : 0;
}

// Called from the first user gesture so sound never starts unexpectedly.
export function unlockAudio() {
  if (ctx) { if (!paused && ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.connect(master);
  calmGain = ctx.createGain(); calmGain.connect(musicBus);
  rushGain = ctx.createGain(); rushGain.connect(musicBus); rushGain.gain.value = 0;
  setMusicOn(musicOn); setSfxOn(sfxOn); applyMaster();
  nextNoteTime = ctx.currentTime + 0.1;
  startMusic();
}

export function pauseAudio() {
  paused = true;
  stopMusic();
  if (ctx && ctx.state === 'running') ctx.suspend();
}

export function resumeAudio() {
  paused = false;
  if (!ctx) return;
  ctx.resume();
  nextNoteTime = ctx.currentTime + 0.1;
  startMusic();
}

export function setRushMusic(on) {
  rushMode = on;
  if (!ctx) return;
  const t = ctx.currentTime;
  calmGain.gain.cancelScheduledValues(t); rushGain.gain.cancelScheduledValues(t);
  calmGain.gain.setValueAtTime(calmGain.gain.value, t);
  rushGain.gain.setValueAtTime(rushGain.gain.value, t);
  calmGain.gain.linearRampToValueAtTime(on ? 0 : 1, t + 1);
  rushGain.gain.linearRampToValueAtTime(on ? 1 : 0, t + 1);
}

// ---------- low-level voices ----------
function tone(freq, dur, type = 'sine', vol = 0.2, when = 0, bus = sfxBus, slideTo = null) {
  if (!ctx || paused) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus);
  o.start(t); o.stop(t + dur + 0.02);
}

let noiseBuf = null;
function noise(dur, vol = 0.2, when = 0, filterFreq = 1200, type = 'lowpass', bus = sfxBus) {
  if (!ctx || paused) return;
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + when;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus);
  s.start(t); s.stop(t + dur + 0.02);
}

// ---------- sound effects ----------
let lastSfx = {};
function throttle(name, ms) {
  const now = performance.now();
  if (lastSfx[name] && now - lastSfx[name] < ms) return true;
  lastSfx[name] = now; return false;
}

export const sfx = {
  pickup(n = 0) { if (throttle('pickup', 40)) return; tone(420 + Math.min(n, 30) * 22, 0.09, 'triangle', 0.18); },
  drop() { if (throttle('drop', 50)) return; tone(160, 0.1, 'sine', 0.3, 0, sfxBus, 90); noise(0.06, 0.08, 0, 600); },
  coin() { if (throttle('coin', 45)) return; tone(1320, 0.08, 'square', 0.06); tone(1760, 0.12, 'square', 0.05, 0.05); },
  pay() { if (throttle('pay', 60)) return; tone(880, 0.06, 'triangle', 0.12); tone(1175, 0.08, 'triangle', 0.1, 0.05); },
  unlockTick() { if (throttle('ut', 70)) return; tone(600, 0.05, 'triangle', 0.08); },
  unlock() {
    noise(0.4, 0.15, 0, 3000, 'bandpass');
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.18, 0.08 * i));
  },
  siren() {
    for (let i = 0; i < 3; i++) tone(600, 0.45, 'sawtooth', 0.09, i * 0.5, sfxBus, 1100);
    noise(1.6, 0.12, 0.2, 500);
  },
  cheer() { if (throttle('cheer', 300)) return; tone(700, 0.1, 'sine', 0.08); tone(1000, 0.12, 'sine', 0.08, 0.08); },
  grumble() { if (throttle('grumble', 250)) return; tone(140, 0.25, 'sawtooth', 0.08, 0, sfxBus, 90); },
  crash() { noise(0.8, 0.35, 0, 2500); tone(90, 0.5, 'sawtooth', 0.15, 0, sfxBus, 40); noise(0.5, 0.2, 0.15, 6000, 'highpass'); },
  star(i) { tone(784 + i * 196, 0.3, 'triangle', 0.2, 0); tone(1568 + i * 392, 0.2, 'sine', 0.08, 0.05); },
  shout() { tone(300, 0.3, 'sawtooth', 0.12, 0, sfxBus, 520); tone(450, 0.3, 'square', 0.06, 0.05, sfxBus, 700); },
  click() { if (throttle('click', 40)) return; tone(900, 0.04, 'triangle', 0.1); },
  honk() { tone(330, 0.18, 'square', 0.07); tone(415, 0.18, 'square', 0.06); tone(330, 0.2, 'square', 0.07, 0.24); tone(415, 0.2, 'square', 0.06, 0.24); },
  error() { tone(220, 0.12, 'square', 0.06); tone(180, 0.15, 'square', 0.06, 0.1); },
};

// ---------- procedural music ----------
// Calm store loop at 100 BPM and a drum-heavy Rush loop at 140 BPM, crossfaded.
const CHORDS = [
  [261.6, 329.6, 392.0], // C
  [220.0, 261.6, 329.6], // Am
  [174.6, 220.0, 261.6], // F
  [196.0, 246.9, 293.7], // G
];
const MELODY = [0, 2, 1, 2, 0, -1, 1, -1, 2, 1, 0, -1, 1, 0, 2, -1];

function startMusic() {
  if (musicTimer || !ctx) return;
  musicTimer = setInterval(scheduleMusic, 30);
}
function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

function scheduleMusic() {
  if (!ctx || paused) return;
  const bpm = rushMode ? 140 : 100;
  const stepDur = 60 / bpm / 2; // eighth notes
  while (nextNoteTime < ctx.currentTime + 0.15) {
    playStep(step, nextNoteTime - ctx.currentTime);
    nextNoteTime += stepDur;
    step = (step + 1) % 64;
  }
}

function playStep(s, when) {
  const chord = CHORDS[Math.floor(s / 16) % 4];
  const beat = s % 16;
  // calm layer
  if (beat % 4 === 0) tone(chord[0] / 2, 0.35, 'triangle', 0.12, when, calmGain);
  if (beat % 4 === 2) chord.forEach((f) => tone(f, 0.18, 'sine', 0.03, when, calmGain));
  const m = MELODY[beat];
  if (m >= 0 && beat % 2 === 0) tone(chord[m] * 2, 0.22, 'triangle', 0.05, when, calmGain);
  // rush layer
  if (beat % 2 === 0) tone(chord[0] / 2, 0.15, 'sawtooth', 0.07, when, rushGain);
  if (beat % 4 === 0) { tone(120, 0.12, 'sine', 0.35, when, rushGain, 45); }
  if (beat % 8 === 4) noise(0.12, 0.18, when, 1800, 'bandpass', rushGain);
  noise(0.03, 0.05, when, 7000, 'highpass', rushGain);
  if (m >= 0) tone(chord[m] * 2, 0.1, 'square', 0.035, when, rushGain);
}
