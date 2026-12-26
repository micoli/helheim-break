# Rooms are generated during development and committed

`npm run rooms:make` and the editor share one generator, which writes rooms as JSON files that are committed. A run only draws among them. Each room can thus be seen, corrected by hand and proved winnable before anyone plays it. A room edited by hand is marked so, and the generator never overwrites it.

## Considered Options

- Generating rooms during the run: endless variety, but no room could be retouched, and a bad one would only be found by a player.
- Drawing every room by hand: the best rooms, but far too slow for a prototype.

## Consequences

- Variety is bounded by the number of committed rooms, and grows by making more.
