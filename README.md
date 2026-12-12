# Dustfall

[Play online](https://lukehart54.github.io/dustfall/) or open **Dustfall.html** in a desktop browser. It contains the entire game, including the art and fonts, and works offline. For development, open **index.html** beside the source files and assets. Both versions work without a server.

## Playing

Draw materials directly into the cavern. The gold arrow points to the active altar. The objective counts particles arriving there. Each solved altar opens a gate or activates the next part of the room. You can pause while drawing.

| Action | Control |
| --- | --- |
| Select a belt slot | 1–7 or click a slot |
| Place material | Drag, or hold to pour |
| Draw a straight line | Hold Shift when starting the stroke, then release the mouse to build |
| Reclaim stone | Right-click or E |
| Change size | Wheel, + and − |
| Pause and resume | Space |
| Single step | Period |
| Change simulation speed | Tab |
| Undo a stroke or reset | Z or R |
| Hint, Codex, Map | H, C, M |
| Element Lab, master trials | L, T |
| Settings | Esc |

On touchscreens, use the on-screen buttons. Turn on **Straight stone lines** in Settings for precision. Landscape gives more space to draw.

## The descent

Choose paths through eight chambers in three regions. Run seeds shuffle the paths, drafts and relics. There are 14 regular layouts and six optional master trials. Pick three elements from a pool of 15 throughout your run. Later basins ask for reactions that depend on your choices.

Starting at the third chamber, one path leads to a master trial. Each trial lends you a fixed kit, so a particular draft is never required. Get your own belt and relics back after the room. You can also open [Trials](https://lukehart54.github.io/dustfall/#trials) to practice without losing hearts or changing your run.

Purple wards block the brush. Moving particles can cross them. Every filled red thorn meter takes a heart. You can undo or reset freely before it fills. Lose the last heart and the run ends.

## The Lab

Open the [Lab](https://lukehart54.github.io/dustfall/#lab) to try all 35 tools. Switch shelves above the belt. Use **Mixes** or [Codex → Reactions](https://lukehart54.github.io/dustfall/#mixes) for 19 live examples. Select **Watch** and the game builds a working setup. Pause and edit it, or undo to restore your previous Lab board.

- **Basics** has stone, sand, water, fire, timber, ice and oil.
- **Sky** has frost, aether, snow, cloud, gale, spark and rime.
- **Garden** has spore, nectar, pollen, sponge, vine, bloom and ember.
- **Forge** has lava, acid, salt, copper, magnet, iron and vent.
- **Arcana** has geyser, sieve, void, echo, sunray, mirror and prism.

Try Spore on a pond, then see how it changes when it meets Aether or Frost instead. Test an electrical circuit with a break in the copper and find a liquid that will carry the spark. Use mirrors to turn a sunray and see how the three colors leaving a prism affect water.

Settings offers a new run with a daily seed. The active run, discoveries and records are stored in the browser. Keep using the same file path and browser profile to resume. Moving the standalone file or switching editions can start a separate save. The Lab and practice boards are temporary.

## Development

The source uses Canvas 2D, Web Audio and plain JavaScript. The simulation has a 400 × 180 cell grid and a fixed 60 Hz timestep. Run the following from the project directory.

- `node build.cjs` rebuilds the portable edition with embedded resources.
- `node tests/routes.cjs` replays 14 regular rooms. Set the environment variable `SEEDS` to 15 to cover all draft choices.
- `node tests/trials.cjs` replays all six advanced rooms with their exact kits. It accepts the same `SEEDS` variable.
- `node tests/alchemy.cjs` exercises the live reactions, field effects, drafts and rewind behavior.
- `node tests/browser.cjs` checks the portable edition in Chrome.
- `node tests/campaign.cjs` plays all eight depths in the source edition.
- `node tests/lab.cjs` checks the Lab, discovery journal, practice rooms, return to run and migration of older saves.

The three browser checks require Playwright on the Node module path and an installed Chrome browser. Neither is a dependency for players.

The backgrounds are original generated artwork. See [the art prompts](assets/art.md). The interface, sprites and moving scenery are drawn in code. Jersey 10 and IBM Plex Mono are included under their respective open font licenses in `assets/fonts`.
