# Echo Water — iPhone-first 3D build path

## Why this branch exists
The owner develops with an iPhone 12 Pro Max only and has no laptop or desktop computer. Unity Editor, Unity Studio, and normal desktop 3D authoring workflows are not available on that device. Unity Build Automation can compile an existing Unity project from GitHub, but it does not create scenes, models, or the project interactively. Therefore a Unity-only workflow would leave the owner unable to preview and play the work during development.

This branch is a separate, practical route to a real 3D game that can be opened and played directly in iPhone Safari. It does not delete or replace the Unity experiment branch `echo-water-unity-3d`, the existing browser prototype on `main`, or the archived boat-game branch.

## Technical direction
- Use Three.js/WebGL for a genuine 3D scene rendered in mobile Safari.
- Keep the app lightweight and touch-first; no install or laptop required for the owner to test each iteration.
- Use a close three-quarter/isometric camera, large physical pipe troughs, visible spring source and garden inlet.
- Build the first playable vertical slice before adding multiple worlds.
- Use a deterministic graph solver separate from visuals. The solver alone decides which pipe segments are wet.
- Render water only in valid source-connected channels. Valid partial progress stays visible; invalid connections remain dry.
- Make the garden visibly alive and restore it progressively only after all stage conditions are satisfied.
- Use low-cost procedural geometry, instanced/reused materials, restrained particles, and mobile quality scaling.

## First vertical slice
1. A lush, recognizable garden with grass, trees, flowers, rocks, and a clear spring/river source.
2. Large, raised, readable 3D pipe pieces with tappable 90-degree rotation.
3. A route puzzle whose challenge comes from valve direction and pressure/sequence constraints, not merely tile count.
4. Correct partial flow advances through the valid network and remains visible.
5. Wrong moves do not advance water; leaks are shown at the actual open port.
6. The final inlet triggers staged irrigation and garden restoration.
7. A responsive layout tested in iPhone Safari.

## Interaction and presentation
- Board fills most of the available phone screen; pieces must be comfortably tappable.
- Tap a piece to rotate it by 90 degrees.
- Keep stage label, moves, and one compact action visible; avoid instruction panels covering the board.
- Add pinch zoom only if needed; default camera framing must already be close.
- Respect safe areas and portrait orientation first, while adapting to landscape.

## Release boundary
This branch is a development route, not a claim that the game is finished. A playable result must be opened in iPhone Safari and tested for touch controls, visual clarity, performance, and puzzle correctness before it is called complete.
