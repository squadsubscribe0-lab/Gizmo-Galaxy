// Platform SDK wrapper: one game, four builds.
//   youtube    -> YouTube Playables SDK  (https://www.youtube.com/game_api/v1)
//   crazygames -> CrazyGames HTML5 SDK v3 (https://sdk.crazygames.com/crazygames-sdk-v3.js)
//   playgama   -> Playgama Bridge         (https://bridge.playgama.com/v1/stable/playgama-bridge.js)
//   web        -> no SDK: localStorage saves, ads are simulated (local testing / own site)
// __PLATFORM__ is replaced at build time, so each build only contains its own branch.
/* global __PLATFORM__ */
export const PLATFORM = typeof __PLATFORM__ !== 'undefined' ? __PLATFORM__ : 'web';

const W = typeof window !== 'undefined' ? window : {};
const SAVE_KEY = 'doorbuster_mart_save_v1';
let loaded = false; // never save before the first load has finished

// ---- pause / audio hooks the game registers; ads and platform events drive them
const pauseCbs = [], resumeCbs = [], audioCbs = [];
const firePause = (why) => pauseCbs.forEach((cb) => cb(why));
const fireResume = (why) => resumeCbs.forEach((cb) => cb(why));
const fireAudio = (on) => audioCbs.forEach((cb) => cb(on));
export function onPause(cb) { pauseCbs.push(cb); }
export function onResume(cb) { resumeCbs.push(cb); }
export function onAudioEnabledChange(cb) { audioCbs.push(cb); }

const localGet = () => { try { return W.localStorage.getItem(SAVE_KEY) || ''; } catch (e) { return ''; } };
const localSet = (s) => { try { W.localStorage.setItem(SAVE_KEY, s); } catch (e) { /* ignore */ } };
const fakeAd = () => new Promise((r) => setTimeout(() => r(true), 400));

// ============================================================ YOUTUBE PLAYABLES
const yt = W.ytgame;
const IN_YT = PLATFORM === 'youtube' && !!(yt && yt.IN_PLAYABLES_ENV);

// ============================================================ CRAZYGAMES
let cg = null;
const cgSDK = () => (W.CrazyGames && W.CrazyGames.SDK) || null;

// ============================================================ PLAYGAMA
let pg = null;

// ------------------------------------------------------------ lifecycle
export async function init() {
  if (PLATFORM === 'youtube' && IN_YT) {
    yt.system.onPause(() => firePause('platform'));
    yt.system.onResume(() => fireResume('platform'));
    yt.system.onAudioEnabledChange((on) => fireAudio(!!on));
  }
  if (PLATFORM === 'crazygames' && cgSDK()) {
    try {
      await cgSDK().init(); cg = cgSDK();
      try { cg.game.loadingStart(); } catch (e) { /* ignore */ }
      try {
        cg.game.addSettingsChangeListener && cg.game.addSettingsChangeListener((s) => fireAudio(!(s && s.muteAudio)));
      } catch (e) { /* ignore */ }
    } catch (e) { console.warn('CrazyGames init failed', e); cg = null; }
  }
  if (PLATFORM === 'playgama' && W.bridge) {
    try {
      await W.bridge.initialize(); pg = W.bridge;
      const EV = pg.EVENT_NAME;
      pg.platform.on(EV.PAUSE_STATE_CHANGED, (p) => (p ? firePause('platform') : fireResume('platform')));
      pg.platform.on(EV.AUDIO_STATE_CHANGED, (on) => fireAudio(!!on));
      pg.advertisement.on(EV.INTERSTITIAL_STATE_CHANGED, (st) => {
        if (st === 'opened') { firePause('ad'); fireAudio(false); }
        else if (st === 'closed' || st === 'failed') { fireResume('ad'); fireAudio(isAudioEnabled()); }
      });
      pg.advertisement.on(EV.REWARDED_STATE_CHANGED, (st) => {
        if (st === 'opened') { firePause('ad'); fireAudio(false); }
        else if (st === 'rewarded') { if (pgRewarded) pgRewarded.got = true; }
        else if (st === 'closed' || st === 'failed') {
          fireResume('ad'); fireAudio(isAudioEnabled());
          if (pgRewarded) { const r = pgRewarded; pgRewarded = null; r.resolve(r.got); }
        }
      });
      if (pg.advertisement.interstitialState === 'opened') { firePause('ad'); fireAudio(false); }
    } catch (e) { console.warn('Playgama Bridge init failed', e); pg = null; }
  }
}

export function firstFrameReady() {
  try { if (IN_YT) yt.game.firstFrameReady(); } catch (e) { console.warn(e); }
}

export function gameReady() {
  try {
    if (IN_YT) yt.game.gameReady();
    if (cg) { cg.game.loadingStop(); cg.game.gameplayStart(); }
    if (pg) { pg.platform.sendMessage('game_ready'); pg.platform.sendMessage('gameplay_started'); }
  } catch (e) { console.warn(e); }
}

// gameplay start/stop: CrazyGames and Playgama want to know when the player is actually playing
let playing = true;
export function gameplayStart() {
  if (playing) return; playing = true;
  try { if (cg) cg.game.gameplayStart(); if (pg) pg.platform.sendMessage('gameplay_started'); } catch (e) { /* ignore */ }
}
export function gameplayStop() {
  if (!playing) return; playing = false;
  try { if (cg) cg.game.gameplayStop(); if (pg) pg.platform.sendMessage('gameplay_stopped'); } catch (e) { /* ignore */ }
}
// big positive moments (East Wing opened, 3-star Rush)
export function happyTime() { try { if (cg && cg.game.happytime) cg.game.happytime(); } catch (e) { /* ignore */ } }

// ------------------------------------------------------------ saves
export async function loadData() {
  let data = '';
  try {
    if (IN_YT) data = (await yt.game.loadData()) || '';
    else if (cg) data = cg.data.getItem(SAVE_KEY) || '';
    else if (pg) {
      const v = await pg.storage.get(SAVE_KEY);
      data = v == null ? '' : typeof v === 'string' ? v : JSON.stringify(v); // Bridge may parse JSON for us
    } else if (PLATFORM !== 'youtube') data = localGet(); // no local fallback inside Playables
    else if (!yt) data = localGet();
  } catch (e) { console.warn('loadData failed', e); logError(); }
  loaded = true;
  return data;
}

export async function saveData(str) {
  if (!loaded) return;
  try {
    if (IN_YT) await yt.game.saveData(str);
    else if (cg) cg.data.setItem(SAVE_KEY, str);
    else if (pg) await pg.storage.set(SAVE_KEY, str);
    else localSet(str);
  } catch (e) { console.warn('saveData failed', e); logError(); }
}

// ------------------------------------------------------------ audio / language
export function isAudioEnabled() {
  try {
    if (IN_YT) return !!yt.system.isAudioEnabled();
    if (cg && cg.game.settings) return !cg.game.settings.muteAudio;
    if (pg) return pg.platform.isAudioEnabled !== false;
  } catch (e) { /* ignore */ }
  return true;
}

export async function getLanguage() {
  try {
    if (IN_YT) return await yt.system.getLanguage();
    if (pg) return pg.platform.language || 'en';
  } catch (e) { /* ignore */ }
  return 'en';
}

export function sendScore(value) {
  const v = Math.max(0, Math.floor(value));
  try {
    if (IN_YT) yt.engagement.sendScore({ value: v });
    if (pg && pg.leaderboards && pg.leaderboards.type && pg.leaderboards.type !== 'not_available') pg.leaderboards.setScore('served', v).catch(() => {});
  } catch (e) { /* ignore */ }
}

// ------------------------------------------------------------ ads
// Rewarded: strictly opt-in from a labelled button. Resolves true only when the reward was earned.
let pgRewarded = null;
export async function requestRewardedAd(placement) {
  try {
    if (IN_YT) return !!(await yt.ads.requestRewardedAd(placement));
    if (cg) {
      return await new Promise((resolve) => {
        cg.ad.requestAd('rewarded', {
          adStarted: () => { firePause('ad'); fireAudio(false); },
          adFinished: () => { fireResume('ad'); fireAudio(isAudioEnabled()); resolve(true); },
          adError: () => { fireResume('ad'); fireAudio(isAudioEnabled()); resolve(false); },
        });
      });
    }
    if (pg) {
      if (!pg.advertisement.isRewardedSupported) return false;
      return await new Promise((resolve) => { pgRewarded = { resolve, got: false }; pg.advertisement.showRewarded(placement); });
    }
    if (PLATFORM === 'youtube' && yt) return false;
  } catch (e) { console.warn('rewarded ad failed', e); fireResume('ad'); return false; }
  return fakeAd(); // web build / local testing
}

// Interstitials: only at natural breaks (after Rush results), never at startup.
export async function requestInterstitialAd() {
  try {
    if (IN_YT) await yt.ads.requestInterstitialAd();
    else if (cg) {
      await new Promise((resolve) => {
        cg.ad.requestAd('midgame', {
          adStarted: () => { firePause('ad'); fireAudio(false); },
          adFinished: () => { fireResume('ad'); fireAudio(isAudioEnabled()); resolve(); },
          adError: () => { fireResume('ad'); fireAudio(isAudioEnabled()); resolve(); },
        });
      });
    } else if (pg && pg.advertisement.isInterstitialSupported) pg.advertisement.showInterstitial('rush_end');
  } catch (e) { fireResume('ad'); }
}

// ------------------------------------------------------------ health
export function logError() { try { if (IN_YT) yt.health.logError(); } catch (e) { /* ignore */ } }
export function logWarning() { try { if (IN_YT) yt.health.logWarning(); } catch (e) { /* ignore */ } }
