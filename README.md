# Gizmo Galaxy

Black Friday gadget-store tycoon in 3D, made with Three.js and Blender.

Play: https://squadsubscribe0-lab.github.io/Gizmo-Galaxy/

Stock the stands, serve shoppers at the counters, survive the Black Friday Rush, hire staff,
open the East Wing, the Repair Center and the Gaming Zone, and shop across the street.

Controls: drag or WASD/arrow keys to walk, pinch/scroll or +/- to zoom.

## Source

`source/` holds the game code (Three.js, ES modules) and the Blender scripts that build the 3D models.
`node build.mjs` (needs esbuild and three) builds one folder per platform in `dist/`:
YouTube Playables, CrazyGames, Playgama and a plain web build.
