# Helheim break

A rogue-lite in a Norse setting. For now, ten floors of five rooms, a boss, a single life. Made for phones, held upright or sideways, and playable on a computer. The words used here are defined in [GLOSSARY.md](GLOSSARY.md), and the main decisions are in [docs/adr](docs/adr). The whole solo mode to come is described in [docs/solo-mode.md](docs/solo-mode.md).

## Play

- Online: https://micoli.github.io/helheim-break/, deployed from `main` once the checks pass.
- `npm install`, then `npm run dev`: http://localhost:5280
- On a phone of the same network: stop `npm run dev`, which cannot run at the same time, then `npm run phone` and open the address it prints. The computer can use http://localhost:5281 meanwhile, editor included.

| | Touch | Keyboard and mouse |
| --- | --- | --- |
| Move | left half of the screen | WASD by position, or arrows |
| Attack | big button, can be held | left button or J |
| Special | top button | right button, K or E |
| Dash | small button | space, shift or L |
| Pause | top right | escape or P |

A room tried from the editor skips the preparation of a run and is fought with the sword: add `&weapon=axe` to its address for the axe.

## Rooms

- http://localhost:5280/editor.html, on the computer that runs the server. It is not part of the build.
- *Try* plays the room as it is, saved or not, on the floor of your choice. *Save* writes `src/shared/room/rooms/<name>.json`, to commit.
- `npm run rooms:make -- <base seed> [room, from 1 to 100]` generates the fight rooms again, or a single one, except those saved from the editor. They are numbered from the smallest to the largest within each batch: 1 to 60, then 61 to 100.

## Design system

- `npm run storybook`: http://localhost:6006, with several components per page and the sizes of phones in the toolbar.
- `src/design`: React components, on top of [Radix](https://www.radix-ui.com/primitives) for behaviour and accessibility. Import them from `src/design/index.ts`.
- Colours, sizes and spacing are in `src/design/styles/tokens.css`. A test checks the contrast of the pairs listed in `src/design/foundations/contrast.ts`.
- The title, preparation, halt, pause and summary screens use it; the display shown during fights does not yet.

## Code

- `src/shared/world`: the rules, without any drawing. Balance is in `rules.ts`, `weapons.ts`, `attributes.ts`, which says what a point is worth, `upgrades.ts`, `hacksilver.ts`, which holds the money and the prices, `purchase.ts`, which says what may be bought before a run, and `fight.ts`, which sets the fight of a room from its floor. `run.ts` goes from room to room, and from floor to floor through a halt.
- `src/shared/room`: the format, checks and generator of rooms.
- `src/playtest`: a simulated player that has to win every room, on several floors, within the goals of `goals.ts`. `npm test` tries floors 1, 5 and 10 and a few whole runs. `npm run playtest -- [runs with each weapon] [threads]` is the full trial: every room on every floor, and many whole runs. It takes a few minutes, and is done each night on GitHub.
- `src/game`: drawing and controls; `src/sound`: synthesized sounds; `src/ui`: screens; `src/i18n`: French and English.
- `src/editor`: the room editor.
- `tools/props`: makes the GLB models of `public/models`, with `npm run models`. The clips of enemies and bosses are in `tools/props/clips`; the game does not play them yet.
- `tools/glb-viewer`: shows them with [glb-viewer](https://github.com/micoli/glb-viewer), with `npm run glb-viewer`: http://localhost:5190/#hero,rusher. A model is shown again as soon as it is made.

Before a commit: `npm run format`, `npm test`, `npm run build`.
