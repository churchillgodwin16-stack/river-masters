# Echo Water — Mobile 3D Prototype

Open this folder through the repository's GitHub Pages deployment after the mobile 3D branch is published:

`/mobile3d/`

## Current prototype scope
- Three.js 3D garden scene with procedural trees, flowers, spring pool, stone board, and visible raised channels.
- Touch rotation of channel pieces in quarter turns.
- A separate brass directional valve must face the correct downstream direction; tapping its handle rotates the valve independently of the channel.
- A deterministic route graph that only wets source-connected channels with matching openings.
- Small animated water droplets travel along the visible route.
- Releasing water starts a gradual garden-restoration animation: the lawn greens, tree crowns recover, and flowers bloom.
- Reset returns the board and garden to their starting state.

## Current limitations
This remains an early playable prototype, not a finished game. The route puzzle currently uses a basic channel-matching rule. Directional valves, pressure and capacity constraints, multi-stage mechanisms, deliberate decoy branches, additional levels, sound, haptics, and a polished water simulation remain future work.

Three.js is loaded from jsDelivr, so the page requires an internet connection.

## Validation status
The source has been updated, but it has **not** yet been run in a browser or tested on an iPhone. Before publishing or merging, validate:
1. The scene loads without JavaScript or WebGL errors on iPhone Safari.
2. Tapping a channel rotates it once and increments the move counter.
3. Water appears only on source-connected channels with matching openings, and stops at a wrongly oriented valve.
4. The brass valve can be rotated independently; water passes only in its indicated direction.
5. Reset restores the original scrambled board, valve direction, and dry garden.
6. Releasing an incomplete route does not trigger restoration.
7. Releasing a complete route keeps the water visible and gradually restores the garden.
8. The board and controls remain usable in portrait orientation.
