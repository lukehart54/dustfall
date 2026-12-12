# Dustfall

Open **Dustfall.html** in a desktop browser. It contains the entire game, including the art and fonts, and works offline. For development, open **index.html** beside the source files and assets. Both versions work without a server.

## Playing

Draw materials directly into the cavern. The gold arrow points to the active altar. The objective counts particles arriving there. Each solved altar opens a gate or activates the next part of the room. You can pause while drawing.

| Action | Control |
| --- | --- |
| Select a belt slot | 1–7 or click a slot |
| Place material | Drag, or hold to pour |
| Draw a straight stone line | Hold Shift when starting the stroke, then release the mouse to build |
| Reclaim stone | Right-click or E |
| Change size | Wheel, + and − |
| Pause and resume | Space |
| Single step | Period |
| Change simulation speed | Tab |
| Undo a stroke or reset | Z or R |
| Hint, Codex, Map | H, C, M |
| Settings | Esc |

On touchscreens, use the on-screen buttons. Turn on **Straight stone lines** in Settings for precision. Landscape gives more space to draw.

## The descent

Choose paths through eight chambers in three regions. Each new run shuffles elemental discoveries, relics and rune puzzles. Room layouts are hand-built. Your choices determine which reactions the later basins require. On the third, sixth and eighth floors, turn every rune to a gold star at the same time. A dark rune shows the number of pulses it needs. Extra pulses cycle stars back to dark runes.

Purple wards block the brush. Moving particles can cross them. Every filled red thorn meter takes a heart. You can undo or reset freely before it fills. Lose the last heart and the run ends.

The Codex explains individual reactions. Use Free Play to try them with unlimited supplies. Settings also offers a new run with a daily seed. The active run and records are stored in the browser. Keep using the same file path and browser profile to resume. Moving the standalone file or switching between editions can start a separate save. Free Play itself is temporary.

## Development

The source uses Canvas 2D, Web Audio and plain JavaScript. The simulation has a 400 × 180 cell grid and a fixed 60 Hz timestep. Run the following from the project directory.

- `node build.cjs` rebuilds the portable edition with embedded resources.
- `node tests/routes.cjs` replays physical solutions for all fourteen layouts. Set the environment variable `SEEDS` to 6 for all six reaction types.
- `node tests/seals.cjs` checks rune puzzle solvability across 1,000 seeds.
- `node tests/browser.cjs` checks the portable edition in Chrome using Playwright.
- `node tests/campaign.cjs` runs through all eight depths, including the seals, using the source edition in Chrome with Playwright.

The two browser checks require Playwright on the Node module path and an installed Chrome browser. Neither is a dependency for players.

The backgrounds are original generated artwork. See [the art prompts](assets/art.md). The interface, sprites and moving scenery are drawn in code. Jersey 10 and IBM Plex Mono are included under their respective open font licenses in `assets/fonts`.
