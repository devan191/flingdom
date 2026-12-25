# Grame

*He hid his heart where grief could not find it. A hundred years later, neither can he.*

**[Play it in your browser](https://devan191.github.io/flingdom/)**

A dark, sad and occasionally very silly story, told by walking, talking and knocking down
castles. You are Lord Gloam, a small demon lord who has felt nothing for a hundred years.
Strangers have thrown you out of your house. Five old friends come with you, and they have
volunteered to be thrown.

![The title screen: a grave with a red scarf, and one lit window](docs/title.jpg)

![Lantern Row, where the lamplighter is still lighting lamps for nobody](docs/village.jpg)

| | |
|---|---|
| ![A castle in the Toll Marches](docs/marches.jpg) | ![A monastery of ice](docs/audit.jpg) |
| ![The customs house on the coast](docs/coast.jpg) | ![Lord Gloam at his own gate](docs/story.jpg) |

## What is in it

- **A story you walk through.** Small places, one after another, with your friends behind you: a village with doors to go through, people who know each other and remember what you did, and roads that really fork. Lantern Row, the first village, is built by hand; the rest follow one at a time.
- **Buildings that come down under their own weight.** Castles, villages, monasteries, palaces and 48 stranger places, built fresh each time. Take out what holds them up and gravity does the rest.
- **People inside with something to lose.** 15 kinds of hero, each with a name, a voice and a face. They bicker, they jeer when you miss, and they panic when you do not.
- **Living scenery:** waterfalls, windmills, fountains, boats and whales, and balloons and biplanes that are worth hitting.
- **The Demon Hand.** Destruction fills your dread. Spend it to grab any block, hero or incoming cannonball and hurl it.
- **12 monsters** that merge and evolve, **45 relics** that change the rules, and **31 materials** that each break in their own way.
- **4 bosses:** a fortress that walks, one that bends gravity, one that flies, and the king in your chair.
- **An original score,** written in code and played live by the browser.
- **Reasons to come back:** permanent upgrades, three siege engines, rising difficulty, endless mode and a daily challenge.

## Run it yourself

```
npm install
npm run dev
```

Then open http://localhost:5199.

| Action | Mouse / touch | Keyboard |
|---|---|---|
| Walk | Press where you want to go | Arrow keys or WASD, Shift to run |
| Talk, look, continue | Press on it | Z or Enter |
| Aim and throw | Drag back, let go | Arrow keys, then Space |
| Use a monster's ability | Click or tap while it flies | Space |
| Demon Hand | Press on a block, hero or cannonball, drag, let go | |
| Pick a monster | Click its card | 1-8 |
| Menus | Click | Arrows and Enter |
| Settings / mute | Buttons, top right | Esc / M |

Add `?seed=grumpy` to the address to share a particular run.

## How it is built

TypeScript, [Phaser](https://phaser.io) for drawing and input,
[Planck](https://piqnt.com/planck.js) (Box2D) for physics, Vite for building. There are no
image, font or audio files: the code draws and plays everything.

- `src/sim`: rules and physics. It knows nothing about graphics, so whole battles run without a browser. Monsters, heroes and materials are in `defs.ts`, relics in `relics.ts`.
- `src/levels`: the fortress architects.
- `src/story`: the script, and everything anybody might say.
- `src/world`: the places you walk through.
- `src/run`: the route, rewards, shops, events and permanent progress.
- `src/art`, `src/audio`: every sprite, letter, sound and song.
- `src/scenes`: the screens.

```
npm test              # rules, relics, saves, and whether every fortress stands up
npm run balance -- 2  # bots play fortresses from region 3 (regions count from 0)
npm run campaigns     # bots play 15 complete runs (needs a Unix-style shell)
npm run build         # production build in dist/
```

Every push to `main` is tested, built and published automatically.
See [CREDITS.md](CREDITS.md) for libraries.
