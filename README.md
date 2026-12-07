## Hosted on GitHub here:

- Play now: https://naberdyev.github.io/SlimeJavascript/
- Direct game page: https://naberdyev.github.io/SlimeJavascript/SlimeVolleyballLegacy.html

Fork of [marler8997/SlimeJavascript](https://github.com/marler8997/SlimeJavascript) updated with:
- Native-refresh-rate `requestAnimationFrame` rendering with a fixed 50 Hz (`20 ms`) physics step and linear state interpolation (preserving original physics and `SlimeAI.js` behavior)
- Offscreen background & scoreboard caching and HiDPI (`devicePixelRatio`) canvas scaling
- Smooth native-FPS rendering even when Slow Motion is enabled, plus an optional FPS counter in Options
- Layout-independent physical key mapping (`Input.js`), page scroll prevention, and automatic pause when hidden/offscreen
