# Dustfall · The Wanderer

[Play the five chapters](https://lukehart54.github.io/dustfall/wanderer/) or open `wanderer/index.html` in the checkout. The page uses the shared assets, particle engine, terrain, sprites and score one directory up. It needs no build or server.

The blue wisp is an optional discovery. Earn the other stars by reaching the arch and by finishing at or under par. You can earn these on different visits. Find all 15 stars to change the traveler's scarf.

## Controls

- Tap a destination with **Walk**. The traveler climbs a living tree and stops at gaps.
- Drag to place **Stone**, or tap once at each end. Tap the first point again to cancel.
- Powers change with the chapter. Select an element and tap its target. The boots and anchor are immediate actions.
- **Undo** restores the last action, including walking. Pause to draw without advancing the world.
- **Hint** offers three increasingly specific clues. The chapter map lets you try any of the five puzzles.
- Keyboard shortcuts include 1–4 for tools, Z for undo, R for restart, M for the map, H for hints, Escape for the guide and Space for pause.

## Development

Work on `codex/wanderer`. The public GitHub Pages snapshot lives in `main` under `wanderer/`. The original game’s entry point and save keys are untouched. The playtest uses local storage keys starting with `dustfall.wanderer.1.`. Each incomplete chapter can resume independently. Undo history lasts for the current visit.

On the development branch, run `node tests/wanderer.cjs` for puzzle, save and undo tests. The browser suite is `node tests/wanderer-ui.cjs` with Playwright and Chrome. Set `WEBKIT=1` for touch WebKit or `DESKTOP=1` for desktop Chrome. To test a deployment, set `WANDER_URL` to the full URL of the playtest folder.

The [art notes](art/README.md) include the generation prompts for the four new backdrops.
