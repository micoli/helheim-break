# Tickets of the solo mode

How [solo-mode.md](solo-mode.md) gets built, one delivery after another. Each ticket fits one branch (7.1 aside), leaves the game playable since `main` is deployed, and comes with tests and texts in French and English.

This file is the only place where tickets are kept: the branch that carries one out ticks its boxes.

## 1. The climb

### 1.1 Set the fight of a room from the floor

_Needs: nothing_

Waves and tiers leave the JSON of rooms. A pure function gives the waves, health and damage of enemies for a floor, from the generator of chance of the run.

- [x] The schema of rooms only describes a place, boss rooms aside, and the committed rooms are converted.
- [x] Health and damage rise with each floor; waves grow and mix until about floor 30.
- [x] Warnings keep their length on every floor.
- [x] The editor tries a room on a floor of choice.
- [x] The current run still works, each of its rooms standing for a floor.

### 1.2 Generate rooms of random size

_Needs: 1.1_

The generator draws the area of a room between that of the proof of concept and twice as much, whatever the floor.

- [x] Pits, blocks, props and spawns grow in number with the area.
- [x] The stock reaches at least 60 fight rooms, spread evenly over the range of sizes; rooms edited by hand are kept.
- [x] `rooms:make` no longer takes a tier.
- [ ] The largest rooms stay fluid on a phone.

### 1.3 Show where enemies out of sight are

_Needs: nothing_

A mark at the edge of the screen points to each enemy out of the view.

- [x] Readable with the phone upright and sideways, and never under the buttons.
- [x] An enemy preparing an attack is told apart.

### 1.4 Climb ten floors of five rooms

_Needs: 1.1_

A run goes through floors 1 to 10, the last room of the tenth being the boss room. It replaces the run of six rooms.

- [x] A room never comes twice on the same floor.
- [x] The run is saved at each room in a new format, and an old save is dropped without an error.
- [x] The display shows the floor and the room (3/5).
- [x] Death and giving up end the run; beating the boss wins it.
- [x] Upgrades picked after a room go away; their catalogue is kept for 3.3. Until 1.6, rooms only give heals.

### 1.5 Rest at a halt and place attribute points

_Needs: 1.4_

Between two floors, a halt gives back 30 % of the health and 2 points to place among strength, speed, dexterity and magic.

- [x] The four attributes act on the fight as the spec describes; critical hits exist.
- [x] The berserker starts with 8 in strength and 4 elsewhere.
- [x] The screen shows what a point changes before it is confirmed, and uses `src/design`.
- [x] Closing the game at a halt brings back to the same halt.

### 1.6 Win and spend hacksilver

_Needs: 1.5_

Enemies and rooms give hacksilver, which is spent at the halt.

- [x] Doors offer hacksilver or a heal.
- [x] The halt sells a full heal, at a price that rises with the floor.
- [x] The amount held is shown during fights and at the halt, and is lost with the run.

### 1.7 Fight with a sword or a two-handed axe

_Needs: 1.5_

_Models: `hero`, `sword`, `axe`_

The weapon decides the chain, reach, arc and pace of the attack, as plain data.

- [x] The two weapons are clearly different to play, and both are visible in the hands of the hero.
- [x] Their damage follows strength.

### 1.8 Prepare a run

_Needs: 1.6, 1.7_

_Models: `hero`, `sword`, `axe`_

Before a run, a screen shows the class and sells the first weapon out of 100 hacksilver.

- [x] Only the berserker can be picked, until delivery 2.
- [x] A run cannot start without a weapon, and what is left is kept.

### 1.9 Face Garm on floor 10

_Needs: 1.4_

_Models: `garm`_

The current boss becomes Garm, the hound that guards Helheim.

- [x] He has a model, a name and moves of his own.
- [x] Every attack is announced on the ground, and he changes pace below half of his health.

### 1.10 Sum up a run (done)

_Needs: 1.6_

At the end of a run, a screen gives the floor reached, time, kills, attributes and weapon, and offers to start again.

### 1.11 Check the balance of the first stretch

_Needs: 1.2, 1.8, 1.9_

The simulated player tries pairs of a room and a floor, with typical attributes and weapon.

- [ ] On each pull request and on `main`: floors 1, 5 and 10. Each night: every floor and room, in a workflow of its own.
- [x] It checks that rooms can be won and last 30 to 90 seconds.
- [x] Figures are tuned until it passes, and the first job stays within the 15 minutes of the CI.

## 2. Classes

### 2.1 Give each class its special

_Needs: 1.8_

_Models: `hero`, which stands for the berserker_

Class, starting attributes, special and allowed weapons become plain data, the berserker being the first.

- [x] Nothing changes in play.

### 2.2 Play the scout

_Needs: 2.1, 7.1 (scout)_

_Models: `scout`, `daggers`, `sword`_

The scout and their flash across the room, with the daggers or the sword.

- [x] The scout can be picked from the first run.

### 2.3 Play the hunter

_Needs: 2.2, 7.1 (hunter)_

_Models: `hunter`, `bow`, `daggers`_

The hunter and their fan of arrows, with the bow or the daggers.

- [x] The hunter can be picked from the first run.
- [x] The bow aims by itself, with the same stick and three buttons.
- [x] It has a weakness that makes distance worth managing.

### 2.4 Play the völva

_Needs: 2.1, 7.1 (völva)_

_Models: `volva`, `rune-staff`, `sword`_

The völva and their circle of runes that hurts and slows, with the rune staff or the sword.

- [x] The völva can be picked from the first run.
- [x] The damage of the staff follows magic.

### 2.5 Keep classes even

_Needs: 1.11, 2.2, 2.3, 2.4_

The simulated player plays each class in the way it asks for.

- [x] Classes stay within 25 % of each other on the sampled floors.

## 3. Equipment

### 3.1 Wear equipment in four slots

_Needs: 2.1_

Weapon, armour, boots and amulet each have a level that sets their figures.

- [x] A new piece replaces the old one, sold back at half its price.
- [x] The preparation of a run also sells simple pieces at 20 to 40.
- [x] Equipment is saved with the run and shown in the pause menu.

### 3.2 Buy and upgrade equipment at the halt

_Needs: 3.1_

The halt offers three pieces the class can use, and the upgrade of a piece worn.

- [x] An offer is compared with the piece worn.
- [x] Offers can be drawn again, at a price that doubles each time within a halt.
- [x] Closing the game does not change the offers.

### 3.3 Give equipment rarities and effects

_Needs: 3.2_

A piece carries no, one or two effects according to its rarity.

- [x] The sixteen former upgrades become effects, each tied to the slots where it makes sense.
- [x] Rarity is readable without relying on colour alone.

### 3.4 Pick a floor item among three

_Needs: 1.6_

Doors may also offer a floor item, picked among three once the fight is won.

- [x] Items act at once, add up, are shown during fights and are gone at the halt.
- [x] At least eight items, stronger than lasting equipment, such as a shield that absorbs three blows.

### 3.5 Find floor items in chests

_Needs: 3.4, 7.1 (chest)_

_Models: `chest`_

Some rooms hold a chest that gives a floor item once the fight is won.

- [x] Its place is part of the room and checked as reachable.

### 3.6 Combine elements

_Needs: 3.3, 3.4_

Effects and floor items carry fire, frost, lightning or blood, and two elements on the same enemy trigger a combination.

- [x] Each of the six pairs has a combination of its own.
- [x] Marks on enemies and combinations are readable on a phone, and have a sound.

### 3.7 Check the balance of equipment

_Needs: 2.5, 3.6_

The simulated player wears typical equipment for each floor.

- [x] No single effect or combination is needed to win, nor wins alone.
- [x] What hacksilver buys follows the difficulty of floors.
- [x] Classes stay within 25 % of each other once equipped.

## 4. The refuge

### 4.1 Keep a lasting profile

_Needs: 1.4_

A profile, apart from the run, survives death.

- [x] It is versioned and migrated; a profile that cannot be read is set aside rather than erased.
- [x] The game asks the browser for persistent storage.

### 4.2 Earn ashes

_Needs: 4.1, 1.10_

Each finished floor gives ashes, bosses above all, and more when deeper.

- [x] They are credited to the profile at the end of the floor, once only, even if the game is closed.
- [x] The summary of a run shows those earned.

### 4.3 Come back to the refuge between runs

_Needs: 4.2_

An illustrated screen replaces the way from the summary to the next run, and leads to its preparation.

- [x] It shows the ashes held.
- [x] It works with the phone upright and sideways.

### 4.4 Buy gifts with ashes

_Needs: 4.3_

Health, starting attributes, a second dash and one revival per run can be bought for good, by steps.

- [x] All gifts together at most double the power of a hero, which a test checks.
- [x] The first stretch stays winnable without any.

### 4.5 Unlock content and comfort with ashes

_Needs: 4.3, 3.6, 2.3, 2.4, 7.1 (spear)_

_Models: `spear`, `daggers`_

Effects, floor items, starting hacksilver and draws of offers can be bought.

- [x] The spear is unlocked for the berserker, the scout and the hunter, and the daggers for the völva. The spear is made here.
- [x] No class is for sale: all four are open from the start.
- [x] What is locked never shows up in a run.

### 4.6 Start a run from an open gate

_Needs: 4.3, 3.2_

Beating a boss opens the next gate for good, and the preparation of a run lets the player pick one.

- [x] The hero gets 20 points per stretch skipped, and 60 % of the usual hacksilver to spend in a wider shop.
- [x] No gate leads anywhere until stretch 2 exists: tests cover it meanwhile.

### 4.7 Export and import the profile

_Needs: 4.1_

The profile can be saved to a file and read back.

- [x] An import asks for confirmation before it replaces the current profile, and refuses a wrong file with a clear message.

### 4.8 Install the game on the home screen

_Needs: nothing_

The game can be installed from the browser, starts full screen and plays offline.

- [x] The refuge, or the title screen before it exists, invites to install it, explains why, and can be dismissed.

## 5. The story

### 5.1 Play dialogues triggered by facts

_Needs: 4.3_

The profile remembers facts, such as a first death, a boss beaten, a floor reached or a class played, and dialogues wait for them.

- [x] Two to six lines, in French and English, which can be skipped and never play twice.
- [x] A test checks that every line exists in both languages and that every dialogue can be reached.

### 5.2 Meet the residents of the refuge

_Needs: 5.1_

The smith, the keeper of the ashes and Ratatoskr, with their portraits and first dialogues.

- [x] The keeper of the ashes sells the gifts, and the smith the unlocks and comfort. Ratatoskr sums up past runs.

### 5.3 Give the four heroes a past (done)

_Needs: 5.1, 2.3, 2.4_

Each class is a dead person with a name, a past and a reason to escape, told over their runs.

### 5.4 Let Hel comment on deaths (done)

_Needs: 5.1_

Hel speaks after a death, according to who dealt it, where, and how often.

### 5.5 Conclude the escapes (done)

_Needs: 5.3, 6.10_

Beating Hel ends the story of the hero, and the escape of all four gives the true ending. The hundredth floor cannot be played until 6.10: tests cover it meanwhile.

## 6. Stretches 2 to 10

### 6.1 Give each stretch its scenery

_Needs: 1.2_

Ground, props, light, sounds and the look of ordinary enemies depend on the stretch rather than on the room.

- [ ] The same room is recognisable but looks different from one stretch to another.
- [x] The stock grows towards 100 rooms.
- [ ] A stretch may give a kind of enemy another model, and a prop another one of the same footprint, without touching rules or rooms.

### 6.2 Open stretch 2: floors 11 to 20

_Needs: 6.1, 4.6, 3.7, 7.1 (stretch 2)_

_Models: `shield-bearer`; looks `oathbreaker`, `bridge-watcher`; boss `modgud`; props `bridge-pillar`, `chain-coil`_

A new enemy, the shield bearer, and Módgud, the keeper of the bridge, on floor 20.

- [ ] The stretch has its own scenery, and its gate opens once the boss before is beaten.
- [ ] The simulated player checks floors 11, 15 and 20.

### 6.3 Open stretch 3: floors 21 to 30

_Needs: 6.2, 7.1 (stretch 3)_

_Models: `venom-rusher`; looks `drowned`, `bloated`; boss `nidhogg`; props `bone-heap`, `serpent-totem`_

A variant of the rusher, and Nídhögg, the dragon that gnaws corpses, on floor 30.

- [ ] The stretch has its own scenery, and its gate opens once the boss before is beaten.
- [ ] The simulated player checks floors 21, 25 and 30.

### 6.4 Open stretch 4: floors 31 to 40

_Needs: 6.3, 7.1 (stretch 4)_

_Models: `bomber`; looks `deckhand`, `oarsman`; boss `hrym`; props `keel-ribs`, `rowing-bench`_

A new enemy, the bomber, and Hrym, the giant at the helm of Naglfar, on floor 40.

- [ ] The stretch has its own scenery, and its gate opens once the boss before is beaten.
- [ ] The simulated player checks floors 31, 35 and 40.

### 6.5 Open stretch 5: floors 41 to 50

_Needs: 6.4, 7.1 (stretch 5)_

_Models: `gale-shooter`; looks `plucked`, `crag-breaker`; boss `hraesvelg`; props `nest`, `feather-cairn`_

A variant of the shooter, and Hræsvelg, the giant eagle, on floor 50.

- [ ] The stretch has its own scenery, and its gate opens once the boss before is beaten.
- [ ] The simulated player checks floors 41, 45 and 50.

### 6.6 Open stretch 6: floors 51 to 60

_Needs: 6.5, 7.1 (stretch 6)_

_Models: `summoner`; looks `whelp`, `cave-watcher`; boss `garm-unbound`; props `stalagmites`, `kennel-post`_

A new enemy, the summoner, and Garm in a stronger form on floor 60.

- [ ] The stretch has its own scenery, and its gate opens once the boss before is beaten.
- [ ] The simulated player checks floors 51, 55 and 60.

### 6.7 Open stretch 7: floors 61 to 70

_Needs: 6.6, 7.1 (stretch 7)_

_Models: `iron-brute`; looks `wolfskin`, `wood-stalker`; boss `modgud-doubled`; props `iron-tree`, `iron-stump`_

A variant of the brute, and Módgud in a stronger form on floor 70.

- [ ] The stretch has its own scenery, and its gate opens once the boss before is beaten.
- [ ] The simulated player checks floors 61, 65 and 70.

### 6.8 Open stretch 8: floors 71 to 80

_Needs: 6.7, 7.1 (stretch 8)_

_Models: `wraith`; looks `root-seer`, `barkskin`; boss `nidhogg-gorged`; props `gnawed-root`, `amber-knot`_

A new enemy, the teleporting wraith, and Nídhögg in a stronger form on floor 80.

- [ ] The stretch has its own scenery, and its gate opens once the boss before is beaten.
- [ ] The simulated player checks floors 71, 75 and 80.

### 6.9 Open stretch 9: floors 81 to 90

_Needs: 6.8, 7.1 (stretch 9)_

_Models: `frost-rusher`; looks `ice-watcher`, `rime-brute`; boss `hrym-rimed`; props `ice-shard`, `frozen-cask`_

A second variant of the rusher, and Hrym in a stronger form on floor 90.

- [ ] The stretch has its own scenery, and its gate opens once the boss before is beaten.
- [ ] The simulated player checks floors 81, 85 and 90.

### 6.10 Open stretch 10: floors 91 to 100

_Needs: 6.9, 7.1 (stretch 10)_

_Models: `hall-brute`; looks `hall-servant`, `hall-guard`; boss `hel`; props `hall-pillar`, `brazier`_

A second variant of the brute, and Hel, in a form of her own on floor 100.

- [ ] The stretch has its own scenery, and its gate opens once the boss before is beaten.
- [ ] The simulated player checks floors 91, 95 and 100.

## 7. Models

### 7.1 Model what the next deliveries show

_Needs: nothing_

Characters, weapons and props are written as code in `tools/props` and made into `public/models` with `npm run models`. This ticket is the exception to one branch per ticket: each batch is a branch of its own, done before the ticket that uses it.

Already there: `hero`, `rusher`, `shooter`, `brute`, `garm`, `sword`, `axe` and the twelve props of the catalog.

Classes and equipment:

| Batch | Models |
| --- | --- |
| Scout | `scout`, `daggers` |
| Hunter | `hunter`, `bow` |
| Völva | `volva`, `rune-staff` |
| Chest | `chest` |
| Spear | `spear` |

Stretches, with the kind whose rules a look keeps, and the prop whose footprint a new one takes:

| Stretch | New enemy or variant | Looks | Boss | Props |
| --- | --- | --- | --- | --- |
| 2 | `shield-bearer` | `oathbreaker` (rusher), `bridge-watcher` (shooter) | `modgud` | `bridge-pillar` (statue), `chain-coil` (barrel) |
| 3 | `venom-rusher` | `drowned` (shooter), `bloated` (brute) | `nidhogg` | `bone-heap` (rock), `serpent-totem` (statue) |
| 4 | `bomber` | `deckhand` (rusher), `oarsman` (brute) | `hrym` | `keel-ribs` (logs), `rowing-bench` (crate-long) |
| 5 | `gale-shooter` | `plucked` (rusher), `crag-breaker` (brute) | `hraesvelg` | `nest` (big-rock), `feather-cairn` (rock) |
| 6 | `summoner` | `whelp` (rusher), `cave-watcher` (shooter) | `garm-unbound` | `stalagmites` (big-rock), `kennel-post` (lamppost) |
| 7 | `iron-brute` | `wolfskin` (rusher), `wood-stalker` (shooter) | `modgud-doubled` | `iron-tree` (lamppost), `iron-stump` (well) |
| 8 | `wraith` | `root-seer` (shooter), `barkskin` (brute) | `nidhogg-gorged` | `gnawed-root` (logs), `amber-knot` (rock) |
| 9 | `frost-rusher` | `ice-watcher` (shooter), `rime-brute` (brute) | `hrym-rimed` | `ice-shard` (big-rock), `frozen-cask` (barrel) |
| 10 | `hall-brute` | `hall-servant` (rusher), `hall-guard` (shooter) | `hel` | `hall-pillar` (statue), `brazier` (barrel) |

How they are made:

- Looks and variants are outfits of `person`, with other colours, headgear and weapon. `whelp` is the exception: a small, simpler `hound`, with its bones and moves.
- `garm-unbound`, `modgud-doubled`, `nidhogg-gorged` and `hrym-rimed` start from the model of the first form and change its colours and a few parts.
- `modgud`, `hrym` and `hel` start from `person`, at another scale, and new enemies too.
- `nidhogg` and `hraesvelg` need bones and moves of their own, as Garm did. The model of `hraesvelg` came before the prototype of his wind, which may change his moves.

Each enemy and each boss also has clips in its file, written in `tools/props/clips`: `idle`, `move`, then at least two moves of its own for an enemy and three for a boss. `npm run glb-viewer` plays them. The game does not: it still draws its poses itself, so each ticket of a stretch either plays the clips or takes its poses from them.

For every batch:

- [x] A model stays within the triangle budget of `npm run models`, or the branch says why not.
- [ ] Enemies of a stretch are told apart by their outline, not by colour alone, at the size of a phone. To check in the game, once they are in it.
- [ ] A look is still recognised as its kind: same build, same way of holding its weapon. `whelp` aside.
- [x] The catalog test covers the new models, and props keep the footprint of the one they replace.

Batches done:

- [x] Scout, for 2.2.
- [x] Hunter, for 2.3.
- [x] Völva, for 2.4.
- [x] Chest, for 3.5.
- [x] Spear, for 4.5.
- [x] Stretch 2, for 6.2.
- [x] Stretch 3, for 6.3.
- [x] Stretch 4, for 6.4.
- [x] Stretch 5, for 6.5.
- [x] Stretch 6, for 6.6.
- [x] Stretch 7, for 6.7.
- [x] Stretch 8, for 6.8.
- [x] Stretch 9, for 6.9.
- [x] Stretch 10, for 6.10.

### 7.2 Remodel the enemies of the first stretch

_Needs: nothing. Comes before 6.2._

_Models: `rusher`, `shooter`, `brute`_

The three ordinary enemies date from the proof of concept: a balaclava and a machete, a bolt rifle, a plate carrier. They become the dead who crowd the gates of Helheim. Later stretches show them too, wherever they have no look of their own.

- [x] `rusher` is a dead raider with a notched blade, `shooter` a hooded dead with a crossbow, `brute` a horned dead with a maul.
- [x] No firearm or modern gear is left on these three.
- [x] File names, bones, builds, main colours and rules do not change.
- [x] The three are told apart by their outline, not by colour alone, at the size of a phone.
- [x] Each model stays within the triangle budget of `npm run models`.

### 7.3 Remodel the props of the first stretch

_Needs: nothing. Comes before 6.1._

_Models: `crate`, `crate-long`, `crate-stack`, `barrel`, `barrels`, `sacks`, `logs`, `well`, `statue`, `lamppost`_

These props date from the proof of concept: an electric lamppost, steel drums, sandbags, a copper statue. They become what the dead brought to the gates of Helheim. Later stretches show them too, wherever they have no prop of their own. `rock` and `big-rock` stay as they are.

- [x] `lamppost` is a carved post with a fire lantern, `barrel` and `barrels` are wooden casks, `sacks` are shrouded bodies, `statue` is a rune stone.
- [x] `well` has crossed gables, crates have iron fittings, `logs` is a funeral pyre.
- [x] File names, footprints, rooms and rules do not change.
- [x] No crate is mistaken for the chest that gives items.
- [x] Each model stays within the triangle budget of `npm run models`.

## Still to be decided in their ticket

- 6.2 to 6.5: the attacks of the four other original bosses. The clips of their models are proposals. The wind of Hræsvelg is tried in a prototype before the rest of his fight.
- 6.2 to 6.10: the order of enemies above, their looks and the props are a proposal. Bosses are settled.
