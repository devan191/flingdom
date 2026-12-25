# Flingdom

*The heroes repossessed your castle. Fling everything until they give it back.*

**[Play it in your browser](https://devan191.github.io/flingdom/)**

A retro physics roguelite that runs in the browser. You are a small, recently evicted demon
lord. Between you and your castle stand four regions of enormous fortresses, full of heroes
who have never paid rent and have a lot to say about your aim.

![Heroes jeering at a missed throw](docs/marches.jpg)

| | |
|---|---|
| ![The Appraiser on top of an ice tower](docs/audit.jpg) | ![Captain Escrow's airship](docs/coast.jpg) |
| ![King Aldous in your chair](docs/castle.jpg) | ![Lord Gloam asks about an iron chest](docs/story.jpg) |

## What is in it

- **Fortresses that really fall down.** 48 building styles and 4 boss fortresses, generated fresh each run: cathedrals, galleons, circuses, opera houses, a palace made of cake. Clear one stronghold and roll on to the next.
- **31 materials and 51 pieces of furniture** that behave differently: jelly bounces, crystal arcs, oil burns, bells stun, and the piano on the third floor is a bad idea.
- **Heroes with opinions.** 15 kinds, each with a name, a voice and something to say. They bicker, they panic, and they laugh when you miss.
- **A story** about a demon lord who cannot remember why he feels nothing, told between battles, by the campfire after defeats, and in the last room of the castle.
- **The Demon Hand.** Destruction fills your dread. Spend it to grab any block, hero or incoming cannonball and hurl it.
- **12 monsters** that merge and evolve at level 3: black holes, chain lightning, tunnelling moles, freezing yetis.
- **45 relics** that change the rules and stack in silly ways.
- **They fight back, too:** shield priests, repairing engineers, dodging jesters, tax men who take your gold, a goose.
- **4 bosses:** a fortress that walks, one that bends gravity, one that flies, and the king in your chair.
- **Full runs** with a branching map, shops, events, campfires and treasure; permanent upgrades, three siege engines, rising difficulty, endless mode and a daily challenge.

## Run it yourself

```
npm install
npm run dev
```

Then open http://localhost:5199.

| Action | Mouse / touch | Keyboard |
|---|---|---|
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
- `src/story`: the script, and everything the heroes might say.
- `src/run`: the map, rewards, shops, events and permanent progress.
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
