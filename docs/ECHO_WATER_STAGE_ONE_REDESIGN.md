# Echo Water — Stage One Redesign

## Product decision

Echo Water is a water-system logic game with a garden restoration payoff. It is not a pipe-rotation demo and it does not need a large 3D world. The puzzle must be satisfying in a clean, compact presentation. A restrained 2.5D treatment may add depth, but readability and mechanics come first.

**Stage One is the proof of the game.** Do not add more stages until this single stage is challenging, understandable, interactive, fair, and enjoyable on a phone.

## What is wrong with the current foundation

The existing level builder creates a guaranteed path, assigns a solution rotation to every path tile, then sprinkles decoy channels and decorative obstacles into unused cells. This makes the intended answer a pre-authored corridor. The current validation mainly checks that the authored path connects; it does not establish that obstacles, water pressure, leaks, gates, or multiple garden needs form a meaningful system.

The new design must not generate a route first and decorate around it.

## Stage One: The Orchard's Broken Waterworks

### Player-facing premise

An old walled orchard sits above a natural spring. A visible stream runs along the lower edge of the play area. The orchard has dried out because its waterworks have failed. The player must restore the water system, not just connect a source to one flower.

The garden should look like a real cultivated place: recognizable soil beds, grass, mature trees, shrubs, flowering plants, stone edging, and a small pond or cistern. It begins visibly dry and stressed, not as a generic desert illustration. Restoration changes the actual garden areas that receive water.

### Screen composition

- Upper/main area: compact, clean puzzle board with clear grid alignment and large touch targets.
- Lower edge: a visible source stream with animated water moving continuously. The source is physically connected to the first intake.
- Board pieces: distinct, legible pipe shapes with visible openings, junctions, valves, gates, and blocked cells. No decorative tile that has no gameplay purpose.
- Side or top HUD: only moves, current water/pressure state, objective status, restart and optional hint. No large instructional cards.
- Garden feedback: small live preview or connected garden beds around the board; each bed responds when its inlet receives water.
- The board and stream must fit the iPhone screen without requiring precision tapping or excessive scrolling.

## Stage One puzzle design

This is a designed multi-condition system, not a straight source-to-flower line.

### Objectives

1. Deliver water from the stream intake to the orchard cistern.
2. Fill the cistern enough to create pressure for the elevated irrigation branch.
3. Supply two separate garden beds through a junction.
4. Prevent water loss through the damaged pipe.
5. Open the locked sluice only after the pressure condition is satisfied.

The player must satisfy all objectives in one functioning network. Reaching one endpoint is not a win.

### Functional components

- **Stream intake:** fixed source with a visible direction of flow.
- **Pipe segments:** straight, elbow, tee and cross-junction pieces. Openings must visibly match; unmatched outlets leak or remain dry according to the component.
- **Selector valve:** routes flow to one branch at a time. Its state is visibly shown and can be changed by the player.
- **Pressure cistern:** stores incoming water. Its fill level changes during simulation; reaching the marked threshold powers the sluice.
- **Sluice gate:** physically blocks a channel until the pressure condition is met. It must not open merely because the player taps it.
- **Damaged pipe:** loses water unless isolated or bypassed. The leak is visible and has a measurable effect on available water.
- **Rock/blocked channel:** occupies space and prevents a pipe from being placed or water from passing. It must be a real obstruction, not a decorative icon.
- **Two irrigation inlets:** each feeds a distinct bed. Both are required.
- **Limited repair/pipe pieces:** where used, the player must choose where to spend them. Do not introduce arbitrary inventory restrictions unless they create a clear strategic decision.

### Intended reasoning

The player first reads the system: the stream, damaged line, cistern, locked sluice and two dry beds. A tempting direct route should fail for a visible, explainable reason: it either leaks, cannot generate the required pressure, or leaves one bed dry.

The player must then:
- isolate or bypass the damaged line;
- route enough water into the cistern;
- use the cistern pressure to release the sluice;
- configure the selector/junction to feed both beds;
- verify that the system holds water without an active leak.

The puzzle should have a small number of meaningful decisions with interacting consequences. It should not be made difficult by hiding the rules, requiring random tapping, or forcing the player to rotate dozens of irrelevant pieces.

## Simulation rules

The water system must be simulated as a network of connected ports and stateful components.

- Every cell has explicit connection ports and a component type.
- Adjacent ports connect only when both ends match.
- Blocked cells cannot carry water.
- A leak removes water from the connected network and affects cistern fill/pressure.
- The valve routes water according to its selected state.
- The cistern accumulates water and exposes a clear fill/pressure state.
- The sluice opens only when its actual pressure requirement is met.
- The two garden inlets are independent objectives.
- Water animation follows only connections that are truly active in the simulation.
- A failed attempt gives a precise clue: leak detected, pressure insufficient, branch not supplied, or gate still locked. Avoid generic success/failure messages.

The simulation should be deterministic and testable. Do not use visual effects as a substitute for water logic.

## Difficulty and fairness target

Stage One should take thoughtful players several minutes, not a few taps or under ten seconds. This is a target to test, not a timer imposed on the player. Prefer no countdown in the first proof build; let the challenge come from reasoning. Track moves and time quietly for balancing, but do not punish exploration while the rules are being learned.

The puzzle is fair when:
- every rule is visible or discoverable through feedback;
- each component behaves consistently;
- there are no fake obstacles;
- a failed configuration has an understandable cause;
- there is at least one valid solution;
- the intended solution is not a single obvious straight corridor;
- the player can reset without losing progress elsewhere.

Do not call the level difficult merely because it has a large grid. Difficulty comes from dependencies between the leak, cistern, valve, sluice and multiple destinations.

## Garden restoration

The garden is not a static victory image. It is a playable-world consequence of the water system.

- The source stream visibly flows throughout play.
- Active pipes show water moving through their actual connected sections.
- The cistern fills progressively.
- Each supplied bed darkens and becomes moist.
- Grass and plants recover in the relevant bed, not everywhere at once.
- Trees and flowers respond subtly after the system is stable.
- The pond or channel receives water only if its own connection is supplied.

Use restrained, polished animation. Avoid generic blinking lights, exaggerated particles, and a giant decorative empty space beneath the board.

## Visual direction

- Mature, clean, neat, premium and calm.
- Strong contrast and clear component silhouettes.
- Natural water colours, restrained stone/metal materials, healthy garden greens.
- Avoid childish icons, cluttered cards, excessive gradients, and decorative UI.
- 2D or 2.5D is acceptable. Full 3D is optional and must never reduce touch accuracy or board clarity.
- The water source and garden must be part of the same coherent scene.

## Acceptance tests before Stage One is called complete

1. The stage cannot be solved by simply following one pre-drawn route.
2. At least two garden destinations must be independently supplied.
3. A leak demonstrably reduces usable water or prevents the pressure condition.
4. The cistern fill state changes as water enters.
5. The sluice remains closed until its pressure requirement is met.
6. The valve changes which branch receives water.
7. A rock/blocker actually prevents a route.
8. Only connected, valid pipe sections animate with water.
9. A wrong configuration produces a useful explanation.
10. A complete valid configuration restores the corresponding garden areas progressively.
11. Every component is tappable and readable on an iPhone 12 Pro Max.
12. Automated tests verify the intended solution and several invalid configurations.
13. A real browser play test verifies touch interaction before deployment is described as playable.

## Build sequence

1. Replace the route-first level generator with explicit component/network definitions for this one stage.
2. Build and test the water simulation independently of graphics.
3. Design the Stage One board around the simulation and verify the solution plus invalid cases.
4. Build the compact board UI and lower stream scene.
5. Connect the live water simulation to pipes, cistern, sluice and garden beds.
6. Add the garden restoration states and restrained sound/haptics.
7. Test on narrow mobile layout and touch input.
8. Only after this stage passes acceptance tests should further stages be designed.

## Release rule

Keep the existing game and 3D experiment intact while the redesign is developed on its own branch. Do not replace the live main game with a concept mock-up. Do not announce completion based only on a successful GitHub Pages deployment or JavaScript syntax check. The user must be able to play the stage and experience the mechanics.

## Interlocking fragment geometry and independent move limit

The picture-reconstruction board now uses deterministic interlocking jigsaw outlines rather than rectangular crops. Each interior edge is generated from a shared grid-boundary seed so neighbouring pieces receive complementary tabs and sockets. The five animal stages vary tab depth and width as the grid becomes more demanding. Tray fragments and empty board positions use the same geometry, while the photograph itself remains clipped to the piece silhouette.

Every attempted placement consumes one move, whether the selected fragment is correct or misplaced. Returning a placed fragment also consumes one move. The countdown timer and move budget are independent loss conditions: reaching zero on either ends the attempt. Completing the final correct placement wins the stage, including when that placement uses the final available move.
