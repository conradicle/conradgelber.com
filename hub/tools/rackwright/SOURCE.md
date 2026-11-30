# Rackwright 3D view

The 3D view uses Three.js 0.187.0 (MIT), already pinned in `play-src/package.json`.
Upstream: https://github.com/mrdoob/three.js/tree/r187
License: `THREE-LICENSE.txt` in this folder.

Local scene source: `play-src/src/rackwright/scene.js`.
Rebuild with `npm run build:rack` from `play-src/`.
The bundled `scene.js` holds library and drawing code only, with no data.
It loads the first time the 3D view is opened, so the 2D planner stays light.
