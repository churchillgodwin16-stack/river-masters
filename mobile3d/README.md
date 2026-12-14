# Echo Water — Mobile 3D Prototype

Open this folder through the repository's GitHub Pages deployment after the mobile 3D branch is published:

`/mobile3d/`

## Current prototype scope
- Three.js 3D garden scene with procedural trees, flowers, spring pool, stone board, and visible raised channels.
- Touch rotation of channel pieces in quarter turns.
- A deterministic route graph that only wets source-connected channels with matching openings.
- A simple end-of-route completion action and reset.

## Important status
This is the first implementation pass, not a finished game. It has not yet been run on an iPhone or profiled on mobile hardware. The current level is a basic pipe-routing prototype; directional valves, pressure/sequence mechanics, richer moving water, progressive garden restoration, audio/haptics, additional stages, and automated puzzle tests remain to be built.

Three.js is loaded from jsDelivr, so the page requires an internet connection.
