// Builds one folder per platform: dist/<platform>/ with index.html + game.js (+ Playgama config).
//   node build.mjs               -> all platforms
//   node build.mjs crazygames    -> just one
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync, statSync, readdirSync, rmSync } from 'fs';

const SDK_TAG = {
  youtube: '<script src="https://www.youtube.com/game_api/v1"></script>',
  crazygames: '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>',
  playgama: '<script src="https://bridge.playgama.com/v1/stable/playgama-bridge.js"></script>',
  web: '',
};
const want = process.argv.slice(2);
const list = want.length ? want : Object.keys(SDK_TAG);
const html = readFileSync("index.template.html", "utf8");
const YT = SDK_TAG.youtube;
if (!html.includes(YT)) throw new Error('index.html must contain the YouTube SDK tag as the placeholder');

for (const p of list) {
  const dir = 'dist/' + p;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  await build({
    entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: ['es2019'],
    outfile: dir + '/game.js', legalComments: 'none', loader: { '.glb': 'binary' },
    define: { __PLATFORM__: JSON.stringify(p) },
  });
  writeFileSync(dir + '/index.html', html.replace(YT, SDK_TAG[p]));
  if (p === 'playgama') writeFileSync(dir + '/playgama-bridge-config.json', JSON.stringify({ platforms: { playgama: { options: {} } }, advertisement: { interstitial: { minimumDelay: 90 } } }, null, 2));
  let total = 0; for (const f of readdirSync(dir)) total += statSync(dir + '/' + f).size;
  console.log(p.padEnd(11), (total / 1024).toFixed(0) + ' KiB');
}
