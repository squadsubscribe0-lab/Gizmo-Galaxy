import { firstFrameReady, logError } from './sdk.js';
import { boot } from './game.js';

// The loading screen is already painted by index.html; tell YouTube the first frame is up.
requestAnimationFrame(() => {
  firstFrameReady();
  boot().catch((e) => { console.error(e); logError(); });
});
window.addEventListener('error', () => logError());
