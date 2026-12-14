# Dustfall

[Play online](https://lukehart54.github.io/dustfall/) or open **Dustfall.html** in a desktop browser. It contains the entire game, including the music, art and fonts, and works offline. For development, open **index.html** beside the source files and assets. Both versions work without a server.

## Playing

Open the [campaign map](https://lukehart54.github.io/dustfall/#map), then select **Begin descent** to start at The First Spring. The first dotted line shows where to draw a stone bridge. Select the Dustfall logo in a chamber to return to the main menu. On the title screen, the five diamonds change the material in the hourglass.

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
| Select or cycle powers, cancel aiming | Q, Esc |
| Element Lab, master trials, Daily Drift | L, T, D |
| Settings | Esc |

On touchscreens, a magnifier follows your finger as you draw. The on-screen buttons cover the keyboard actions. Turn on **Straight stone lines** in Settings for precision. Landscape gives more space to draw.

## Music box

Open the [Music box](https://lukehart54.github.io/dustfall/#music) with the musical note on the title screen or from Settings. Tap a song to repeat it, or choose **Follow the map** to start each new area with its theme and continue through the score. Music starts after a tap, click or keypress. It keeps its tempo while you pause or speed up the simulation. Leaving the tab silences it.

The volume slider affects music only. Settings has a separate toggle for effects. The speaker on the title screen or desktop toolbar mutes both. Preferences stay on this device.

| Original theme | Area |
| --- | --- |
| Where the Brook Bends | The Verdant Deeps |
| Lanterns in the Rain | Violet Vaults |
| Applewood & Ash | The Sun Forge |
| The Little Waterwheel | Workshop |
| A Pocketful of Stars | Daily Eclipse |

The five pieces play for just over eight minutes. `music.js` holds the scores and arrangements. `sound.js` synthesizes the instruments and stereo reverb in the browser. No streaming or sample downloads are required.

## The descent

Choose paths through eight chambers in three regions. Run seeds shuffle the paths, drafts and relics. There are 14 regular layouts and six optional master trials. Pick three elements from a pool of 15 throughout your run. Later basins ask for reactions that depend on your choices.

The map shows the 26 possible stops. Clearing a chamber opens the next fork. Gold paths are available now, blue paths show the exits from your selection, and green marks the route you took. The inner paths can cross to the opposite side. Outer paths lead to a nearby chamber or the next special challenge. Choose a glowing stop and press **Enter chamber**. Two regular rooms in the Violet Vaults are marked with hearts. Each one you clear restores one heart, up to five.

Use **Scout routes** while drafting to plan ahead. Select a stop, then **Preview** for its terrain and objectives. Some basins change with the element you draft. The map also shows your current **Pack**. Open it during play with **M** to scout without changing your puzzle. Daily Drift has a separate route and score.

After the first room, an optional task offers a shard for using your draft. Complete the reaction and solve the room to bank it. Spend one shard to reroll your choices or two for a heart. Master trials in the campaign grant a shard for clearing them.

Every other room offers a choice of relics. Each includes an active power with one charge per regular chamber. Repeated picks add charges. Pick a glowing button in the lower left, then aim in the cavern. The simulation pauses as you aim. Undo restores the charge. All three powers are unlimited in the Lab.

| Power | Cast | Interaction to try |
| --- | --- | --- |
| Slipstream | Drag from loose matter toward a destination to carry it along the arrow. | Drop Spark into the wind to send a bolt toward a copper wire. |
| Sunburst | Tap for an expanding wave of heat that reaches into wards. | Hit a Bloom to launch a flock of phoenixes. |
| Waygate | Drag from a stream to open air to connect two places across rock. | Feed Frost to the entrance to turn water into snow. Feed Aether to lift water or sand instead. |

Starting at the third chamber, the outer paths offer a master trial on one side and a Workshop on the other. Each trial lends you a fixed kit without relic powers, so a particular draft is never required. Get your own belt and relics back after the room. You can also open [Trials](https://lukehart54.github.io/dustfall/#trials) to practice without losing hearts or changing your run.

Purple wards block the brush. Moving particles can cross them. Every filled red thorn meter takes a heart. You can undo or reset freely before it fills. Lose the last heart and the run ends.

## Daily Drift

[Play today’s three rooms](https://lukehart54.github.io/dustfall/#daily). The shared card resets at midnight UTC. Eighteen rooms rotate through 216 different three-room cards. Each card has an opening, an ascent and a finale. The layouts shift and some reflect. Each room provides one to three powers, a fixed set of materials and a target stroke count. Place materials or use a power to spend a stroke.

The icons on each card show the altars in order. During play, select the lower-right stroke counter to check objectives, progress and remaining powers. This does not count as a hint. Select **Hint** for a nudge specific to the current altar.

Try combining powers and elements. Paint Frost or Aether on the blue Waygate entrance to change the flow. The ring can accept a sample even when full of water. Slipstream can carry a Spark as lightning and Sunburst can launch a flock from a garden.

Earn a star for each of the following in every room.

- Solve the room.
- Use no more strokes than the target.
- Solve without opening a hint.

Undo is free. Resetting preserves hint use for that attempt. Replay after solving to improve your best result. Finish all three to extend your streak. The seven-day strip marks completed days and gives a gold star for nine-star days. **Share result** copies a spoiler-free emoji grid, score, stroke count and play link. Each row is a room (🟩 Opening, 🟪 Ascent, 🟧 Finale). The columns show whether you solved it, met par and skipped hints. A ⬛ marks a missed star. Sealing the bonus adds a 🌘 Eclipse line. If the card includes a previous layout, rows show only the number of stars earned. The daily card has its own save and leaves the campaign untouched. If a room changes in an update, an incompatible unfinished board starts fresh. Stars already earned that day stay banked.

### Daily Eclipse

Clearing the three rooms at any score unlocks an optional machine. Open the crescent on the results screen or daily map. Draw a design, press **Run**, then use **Edit** to rewind as often as you like.

The first altar opens a second source when it meets its quota for a second. Feed both open altars in the same second to release the last source. Supply all three for three consecutive seconds before the 30-second test ends. The numbers under the altars show deliveries and targets per second. The briefing shows the opening order. On the results screen, each chart column represents one second. Green means the altar met its target, amber shows a partial delivery and the darkest bars mark locked altars.

Seven machines rotate through the week. Hints are free here. A clear earns a crescent on the seven-day strip. Your draft and lowest-stroke solution are saved separately for today. The shared result adds your best Eclipse stroke count. Playing or skipping the bonus leaves your nine-star score and streak alone.

## Clockwork Caverns

[Open the Workshop](https://lukehart54.github.io/dustfall/#workshop) to build six machines. **Twin Falls** shows the first two slopes. Drag each line from the top of the dotted roof toward one of the water altars. Press **Run** and watch both streams.

- Build while time stands still. Nearly horizontal belts straighten automatically. Wire ends snap to nearby contacts. Bright dots show possible power paths while you build. Wet a Sensor or let grains hit it to start the flow of power.
- Each altar lists how many particles it needs per second. During a test, the bar shows this second’s deliveries. The numbers show the last full second and the target. Fill every altar for three consecutive seconds within a 20-second test.
- Press **Edit** or Space to rewind to your design. Erasing refunds every part you drew. Undo a stroke with Z. Your last design in each practice room and your best solutions stay in this browser.
- Match par to earn a gold star. **Share replay** copies a link for solutions up to 200 strokes. The link includes the drawing commands. Friends can watch or edit a temporary copy. They keep their own designs and records.

A gear on the campaign map marks a Workshop. Start with a fresh design and a fixed kit. Win one shard for solving, or two for matching par. Testing costs no hearts. To leave an unfinished machine, open the run map and choose **Change route**. Choosing another room discards this design. Campaign designs and Workshop practice saves are independent.

## The Lab

Open the [Lab](https://lukehart54.github.io/dustfall/#lab) to try all 42 tools. Switch shelves above the belt. Use **Mixes** or [Codex → Reactions](https://lukehart54.github.io/dustfall/#mixes) for 27 live examples. Select **Watch** and the game builds a working setup. Pause and edit it, or undo to restore your previous Lab board.

- **Basics** has stone, sand, water, fire, timber, ice and oil.
- **Sky** has frost, aether, snow, cloud, gale, spark and rime.
- **Garden** has spore, nectar, pollen, sponge, vine, bloom and ember.
- **Forge** has lava, acid, salt, copper, magnet, iron and vent.
- **Arcana** has geyser, sieve, void, echo, sunray, mirror and prism.
- **Machines** has dynamo, sensor, boiler, sluice, lift and two conveyor directions. Try drawing a Copper wire from a Dynamo to a Lift, then feeding it sand from a conveyor.

Try Spore on a pond, then see how it changes when it meets Aether or Frost instead. Test an electrical circuit with a break in the copper and find a liquid that will carry the spark. Use mirrors to turn a sunray and see how the three colors leaving a prism affect water.

Settings also offers a date-seeded version of the full campaign. Starting it replaces your campaign. Daily Drift is separate. The active run, discoveries and records are stored in the browser. Keep using the same file path and browser profile to resume. Moving the standalone file or switching editions can start a separate save. The Lab and master trial practice boards are temporary.

## Development

The source uses Canvas 2D, Web Audio and plain JavaScript. The simulation has a 400 × 180 cell grid and a fixed 60 Hz timestep. Run the following from the project directory.

- `node build.cjs` rebuilds the portable edition with embedded resources.
- `node tests/music.cjs` renders the full soundtrack and checks live sound, volume, mute migration, playback selection and tab visibility.
- `node tests/expedition.cjs` checks connectivity, rewards and draft previews across 500 seeds. `node tests/map-ui.cjs` plays the first fork with touch controls, including previews, saving and returning to a draft.
- `node tests/map-paint.cjs` checks screenshots of every campaign island before tapping in portrait and landscape. `node tests/share.cjs` checks text selection and copying. Set `WEBKIT=1` for either test to run it in Playwright WebKit.
- `node tests/routes.cjs` replays 14 regular rooms. Set the environment variable `SEEDS` to 15 to cover all draft choices.
- `node tests/trials.cjs` replays all six advanced rooms with their exact kits. It accepts the same `SEEDS` variable.
- `node tests/alchemy.cjs` exercises the live reactions, field effects, drafts and rewind behavior.
- `node tests/powers.cjs` checks all 15 shard tasks, charge limits, wards, power duration and collisions.
- `node tests/daily.cjs` replays the 18 daily layouts and verifies the 216-card cycle. With `CARDS=216` it solves all 648 scheduled rooms starting on UTC day 20800. Use `START` to change the first day.
- `node tests/shortcuts.cjs` checks the former one-action wins, alternate solutions, heat range and gate infusion.
- `node tests/daily-ui.cjs` solves six dates covering every layout in Chrome. Set `TOUCH=1` to test emulated phone gestures.
- `node tests/eclipse.cjs` checks seven machines, staged unlocks, light collisions, rewind, empty builds and single pieces. Set `ECLIPSE=1` and run `node tests/daily-ui.cjs 20800 20801 20802 20803 20804 20805 20806` to play a week of full cards, including the bonus, in Chrome.
- `node tests/daily-upgrade.cjs` checks old scores, incompatible saves, hint use and the midnight UTC rollover.
- `node tests/drift.cjs` plays a full daily card in Chrome, checks a nine-star result, verifies save isolation and tests copying the result.
- `node tests/browser.cjs` checks the portable edition in Chrome.
- `node tests/campaign.cjs` plays all eight depths in the source edition. Set both `RUN_SEED` and `SHARDS` to 1 to also test the shard economy and power rewind.
- `node tests/lab.cjs` checks the Lab, discovery journal, practice rooms, return to run and migration of older saves.
- `node tests/workshop.cjs` checks all six machines, beat scoring, blueprint round trips, unsuccessful designs and rewind.
- `node tests/machines.cjs` solves the six machines in the portable game and checks saves, revisions and shared replays. Run `tests/campaign.cjs` with `GEARS=1` to check campaign rewards and route changes.
- `node tests/touch.cjs` checks touch gestures in emulated portrait and landscape views.

The browser checks require Playwright on the Node module path and an installed Chrome browser. Neither is a dependency for players.

The backgrounds are original generated artwork. See [the art prompts](assets/art.md). The interface, sprites and moving scenery are drawn in code. Jersey 10 and IBM Plex Mono are included under their respective open font licenses in `assets/fonts`.
