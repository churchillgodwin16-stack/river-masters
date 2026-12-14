# ECHO WATER

A mobile-first garden restoration puzzle game.

## Game idea
Every garden was once alive. Its water supply failed, the garden withered, and the player must restore it by solving a timed channel-connection puzzle. Tap a channel tile to rotate it. When the spring connects continuously to the garden inlet, release the water and watch the garden come alive.

## Current prototype
- Story preview before each stage.
- Three garden stages: The Forgotten Garden, The Frozen Garden and The Sunken Courtyard.
- Tap-to-rotate straight, elbow and floodgate channels.
- Pressure-switch mechanic that opens the ancient floodgate.
- Automatic startup validation of every authored solution route, including gate traversal.
- Sound effects and supported-device haptic feedback.
- Water-route validation before release.
- Channel-by-channel animated water flow.
- Glowing hint that identifies a channel needing adjustment.
- Completed-stage progress saved locally in the browser.
- Countdown timer, restart, hint message and stage retry.
- Restoration screen after a successful route.
- Responsive mobile-first layout.

## Controls
1. Open `index.html` in a browser or publish with GitHub Pages.
2. Tap **Enter the Garden**.
3. Tap channel tiles to rotate them clockwise.
4. Connect the spring source to the garden inlet.
5. Tap **Release the Water** to test the route.
6. Complete the connection before the timer expires.

## Technology
Vanilla HTML, CSS and JavaScript. No 3D engine, build step, paid service or backend is required for this prototype.

## Next development work
- Replace the CSS garden scene with bespoke illustrated garden environments and richer restoration animations.
- Improve the puzzle authoring format and add automated solvability checks for every level.
- Add gates, splitters, pressure switches and multi-branch water routing.
- Expand the authored level set with increasingly varied garden mechanics.
- Add carefully balanced timers, sound design, accessibility settings and local progress saving.
- Add online daily puzzles and leaderboards only after the offline game is proven enjoyable.

## Project identity
The GitHub repository name remains `river-masters` for now; the application itself is branded **Echo Water**.
