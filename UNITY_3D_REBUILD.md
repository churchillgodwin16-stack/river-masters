# Echo Water — Unity 3D Rebuild Foundation

## Decision
Echo Water is moving from the browser-only HTML/SVG prototype toward a native 3D game built in Unity. This branch preserves the existing browser prototype on `main`; it does not overwrite it or the archived River Masters boat-game branch.

This document is the implementation contract for the Unity rebuild. It is not a claim that a Unity player build already exists.

## Experience target
A mature, premium, tactile 3D garden-restoration puzzle. The garden and puzzle are one continuous world. The player should see the water source, the large physical pipe pieces, the route, and the garden destination at a comfortable mobile viewing distance. The puzzle board must occupy most of the play view; pipes must be large enough to inspect and manipulate without zooming into tiny tiles.

### Camera and board
- Use a slightly elevated isometric / three-quarter camera, not a distant overhead view.
- Frame the active puzzle so the board fills roughly 65–75% of the usable play area on a phone.
- Use chunky, clearly readable stone or metal channel pieces with visible inner troughs, rims, joints, and water depth.
- Keep the spring/source and garden inlet visible in the same composition whenever the level layout permits.
- Support pinch zoom and drag-pan only as secondary controls; default framing must already be close and legible.
- Keep HUD minimal: stage, remaining time (where appropriate), and a small move/flow indicator. No repeated tutorial paragraphs over the board.

## Puzzle design: technique before piece count
Difficulty must come from reasoning and interacting systems, not simply a large number of connections. Each level should be authored around a deliberate solution graph with plausible alternatives and constraints.

Use a combination of mechanics, introduced gradually:
1. **Port topology:** straight, elbow, three-way junction, four-way junction, splitters, and capped ends. A pipe only connects when the actual facing ports align.
2. **Flow direction:** one-way valves and directional gates. A geometrically connected pipe can still be wrong if it points against the required flow.
3. **Pressure and capacity:** long routes, narrow channels, and branches consume or divide pressure. A route can be connected but fail to deliver enough flow to the garden.
4. **Sequenced mechanisms:** pressure locks, paired valves, sluice gates, and switches that must be activated in a meaningful order.
5. **Route planning:** branches can be decoys or lead to optional mechanisms; dead ends and leaks are visible and consequential.
6. **Information, not guesswork:** show subtle physical clues (valve markings, water marks, pressure gauges, garden channels) so a careful player can reason out the correct solution.

Do not use every mechanic at once. Each stage should teach one new idea, then combine known ideas in later stages. A longer puzzle is not automatically a harder puzzle.

## Feedback and progression rules
- An incorrect rotation or connection does not advance the network. It should produce a restrained physical response only: a dry click, a brief resistance animation, or a small misalignment cue. No fake water progress.
- When a move creates a valid source-connected segment, that segment visibly changes: water enters the channel, fills its trough, and travels forward with a travelling surface/foam highlight. A joint can seal, a valve can turn, or a pressure indicator can rise.
- Valid partial progress remains visible while the player solves the rest of the route.
- Water must travel only through the currently valid connected network. It must not illuminate every tile at once.
- Leaks must visibly spill from the actual open port and wet the nearby ground. The garden should not restore from an invalid route.
- Reaching the final garden inlet triggers a staged restoration sequence: water enters the garden's irrigation channels, soil darkens, grass and leaves recover, flowers open, and ambient life returns.
- The destination should require satisfying all level-specific conditions, not merely touching the final tile.
- The player must be able to understand why a move worked or failed from the world response, without a wall of explanatory text.

## Living world
Each garden is a distinct authored 3D environment, not a recoloured copy:
- **Stage 1 — The Overgrown Spring Garden:** lush but visibly drying; broad stone irrigation channels, mature trees, grass, flowering beds, and a clear spring source.
- **Stage 2 — The Glasswater Conservatory:** glass structures, reflective pools, tropical planting, different channel materials and a new mechanical constraint.
- **Stage 3 — The Sunken Courtyard:** terraced stone garden, height changes, sluice mechanisms, cascades, and a multi-condition final route.

Ambient animation should include moving leaves and grasses, insects/birds used sparingly, drifting pollen, subtle wind, and moving water. These effects must not obscure pipe ports or puzzle clues.

## 3D water approach
Start with a robust real-time channel-water system rather than attempting expensive full fluid simulation on mobile:
- Mesh troughs with a water surface fitted to each channel segment.
- Flow direction and speed driven by the validated connection graph.
- Animated UVs / shader flow, moving highlights, ripples, and small foam particles.
- Water level/pressure state per segment.
- Dedicated spill emitters at open or invalid ports.
- A continuous source-to-destination flow event when the route is complete.

This gives visible, responsive water that behaves consistently with the puzzle rules and is much more suitable for mobile than a costly general-purpose fluid solver. The implementation should be profiled on real phones.

## Technical architecture
- Engine: Unity 6 LTS (confirm the exact installed LTS version when the project is created).
- Language: C#.
- Rendering: URP, with mobile quality tiers and conservative post-processing.
- Input: touch-first rotation; tap a pipe to rotate it in fixed 90-degree steps. Add a subtle tactile haptic on supported devices.
- Core systems: LevelDefinition data assets, PipePiece, PipePortTopology, FlowGraph, FlowSolver, Valve/Gate mechanisms, WaterVisualController, GardenStateController, StageProgress, and SaveSystem.
- Keep puzzle logic independent of rendering so every stage can be validated with automated tests.
- Use deterministic authored levels first. A procedural generator can come later, after the solver and difficulty checks are reliable.
- Target a stable mobile frame rate; use pooled particles, instanced/reused materials, baked lighting where possible, and quality scaling.

## Validation requirements
Before a stage is called complete:
- Automated tests prove the intended solution reaches the garden and satisfies all gates/pressure requirements.
- Tests prove at least several plausible wrong routes do not complete the level.
- Tests prove a wrong move does not advance the flow graph.
- Tests verify partial valid flow persists when another section remains unsolved.
- Test the actual touch hit areas and readability at phone resolution.
- Playtest with people who did not design the puzzle; tune difficulty from observed solve times, not intuition alone.

## Build boundary and honest status
The current repository contains a browser prototype and SVG garden illustrations. GitHub file editing alone cannot run the Unity Editor, author/test all 3D assets interactively, or produce a verified iOS/Android player build. The Unity project must be created and tested in Unity Editor. Code and project scaffolding can be prepared in the repository, but a real playable 3D result must not be claimed until the project opens, builds, and is tested on a device.

## First vertical slice
Build one complete playable garden, not three shallow demonstrations:
1. 3D garden environment with source, large visible pipe board, and destination.
2. A technically meaningful puzzle using directional valves plus a pressure/sequence condition.
3. Valid partial flow with visible water advancing segment by segment.
4. Wrong connections remain dry and do not advance.
5. Final flow restores the garden through a visible staged animation.
6. Touch-first controls and phone performance test.

Only after this vertical slice is convincing should the other gardens and stages be migrated.
