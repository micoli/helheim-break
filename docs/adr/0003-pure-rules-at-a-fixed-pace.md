# The rules are pure and advance at a fixed pace

`src/shared` knows neither the browser nor Three.js. It advances a world of plain data by steps of a sixtieth of a second, from one intent per hero and a seeded generator of chance. Drawing and sound only read the world and the events of each step. A world holds a list of heroes, though there is a single one today.

This costs a little discipline now and allows tests and a simulated player to fight without a browser. It also leaves room for a shared game later, for which no network code is written yet.

## Considered Options

- Moving the scene objects directly: quicker to write, but neither testable nor shareable.
- A physics engine: circles against segments are all the game needs.
