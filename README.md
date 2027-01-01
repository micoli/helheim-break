# Helheim break

A rogue-lite in a Norse setting. A hundred floors of five rooms in ten stretches, a boss at the end of each, a single life, and a refuge where ashes make the next heroes stronger. Made for phones, held upright or sideways, and playable on a computer. The words used here are defined in [GLOSSARY.md](GLOSSARY.md), and the main decisions are in [docs/adr](docs/adr). The whole solo mode is described in [docs/solo-mode.md](docs/solo-mode.md).

## Play

- Online: https://micoli.github.io/helheim-break/, deployed from `main` once the checks pass.
- `npm install`, then `npm run dev`: http://localhost:5280
- It can be installed from the browser, and then plays offline. While open, it looks for a new version every ten minutes and when it comes back to the front; the title screen then offers to load it. The service worker is only part of the build: `npm run build`, then serve `dist`.
- On a phone of the same network: stop `npm run dev`, which cannot run at the same time, then `npm run phone` and open the address it prints. The computer can use http://localhost:5281 meanwhile, editor included.

| | Touch | Keyboard and mouse |
| --- | --- | --- |
| Move | left half of the screen | WASD by position, or arrows |
| Attack | big button, can be held | left button or J |
| Special | top button | right button, K or E |
| Dash | small button | space, shift or L |
| Pause | top right | escape or P |

The title screen leads to the settings, where the volumes and the keys can be changed.

A room tried from the editor skips the preparation of a run and is fought by the berserker with the sword. Add `&class=scout`, `hunter` or `volva` to its address for another class, and `&weapon=axe`, `daggers`, `bow`, `rune-staff` or `spear` for another weapon it can use, unlocked or not.

## Rooms

- http://localhost:5280/editor.html, on the computer that runs the server. It is not part of the build.
- *Try* plays the room as it is, saved or not, on the floor of your choice. *Save* writes `src/shared/room/rooms/<name>.json`, to commit.
- `npm run rooms:make -- <base seed> [room, from 1 to 100]` generates the fight rooms again, or a single one, except those saved from the editor. They are numbered from the smallest to the largest within each batch: 1 to 60, then 61 to 100.

## Design system

- `npm run storybook`: http://localhost:6006, with several components per page and the sizes of phones in the toolbar.
- `src/design`: React components, on top of [Radix](https://www.radix-ui.com/primitives) for behaviour and accessibility. Import them from `src/design/index.ts`.
- Colours, sizes and spacing are in `src/design/styles/tokens.css`. A test checks the contrast of the pairs listed in `src/design/foundations/contrast.ts`.
- The title, refuge, preparation, halt, pause and summary screens use it; the display shown during fights does not yet, but for the choice of a floor item.

## Code

- `src/shared/world`: the rules, without any drawing. Balance is in `rules.ts`, `classes.ts`, which says what each class starts with, `specials.ts`, `weapons.ts`, `attributes.ts`, which says what a point is worth, `equipment.ts`, which holds the figures of pieces and what is offered, `effects.ts` and `items.ts`, which say what effects and floor items do, `elements.ts`, which holds marks and combinations, `hacksilver.ts`, which holds the money and the prices, `purchase.ts` and `shop.ts`, which say what may be bought before a run and at a halt, `fight.ts`, which sets the fight of a room from its floor, `bosses.ts`, which holds the ten bosses, and for what outlives a run `profile.ts`, `ashes.ts`, `gifts.ts`, `unlocks.ts`, `comforts.ts`, `gates.ts` and `facts.ts`. `run.ts` goes from room to room, and from floor to floor through a halt.
- `src/shared/story`: the dialogues, with who speaks, where, and the facts they wait for. Their lines are in `src/i18n/story.ts`, and the portraits in `src/ui/portraits`.
- `src/shared/room`: the format, checks and generator of rooms.
- `src/playtest`: a simulated player that has to win every room, on several floors, within the goals of `goals.ts`. `npm test` tries floors 1, 5 and 10, each class with one of its weapons in each room, then the same floors of every later stretch in one room out of ten, every boss, and a few whole runs. `npm run playtest -- [runs with each class and weapon] [threads]` is the full trial: every room on every floor of the first stretch, many whole runs, each effect and combination alone, a sample of the later stretches, and a few runs from each of their gates. It takes about ten minutes, and is done each night on GitHub, shared out over eight machines.
- `src/game`: drawing, controls, what each stretch looks like in `scenery.ts`, how enemies are drawn in `looks.ts` and by which clips of their models in `gestures.ts`, the pictures of heroes, weapons and pieces shown in menus in `previews.ts`, and what is stored on the device: the run in `save.ts`, the profile in `profileStore.ts` and `profileFile.ts`, the keys in `keys.ts`; `src/sound`: synthesized sounds, and the ambience of each stretch in `ambiences.ts`, and the volumes in `volumes.ts`; `src/ui`: screens; `src/i18n`: French and English.
- `src/monitoring`: errors sent to Sentry, without anything about the player. Off unless `VITE_SENTRY_DSN` is set at build time, which the CI reads from the repository variable of that name.
- `src/editor`: the room editor.
- `tools/pwa`: the service worker, written at each build with the list of files to keep, and the drawing of the icons of `public/icons`.
- `tools/props`: makes the GLB models of `public/models`, with `npm run models`. The clips of enemies and bosses are in `tools/props/clips`; the game plays them, but for heroes, both forms of Garm and the three enemies of the first stretch, whose poses are made in `src/game`.
- `tools/glb-viewer`: shows them with [glb-viewer](https://github.com/micoli/glb-viewer), with `npm run glb-viewer`: http://localhost:5190/#hero,rusher. A model is shown again as soon as it is made.

Before a commit: `npm run format`, `npm test`, `npm run build`.
