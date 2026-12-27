# Solo mode

The target of the solo mode, a rogue-lite climb of a hundred floors. What is already built is ticked in the [tickets](solo-mode-tickets.md). Words are defined in [GLOSSARY.md](../GLOSSARY.md), and the reasons behind the main choices are in [adr](adr).

Every figure is a **starting value**, to be tuned by the playtest.

## The climb

- A hundred floors of five rooms, grouped in ten stretches of ten floors.
- A room lasts about one minute, so a stretch takes about fifty.
- The five rooms of a floor are fights. On the tenth floor of a stretch, the fifth is the boss.
- Rooms come from a stock of sixty to a hundred, and never come twice on the same floor. The floor decides which enemies are met ([0004](adr/0004-a-room-is-a-place-and-the-floor-sets-its-fight.md)).
- The run is saved at each room, so that it can be played in several sittings.
- This mode replaces the current run of six rooms. A save in the old format is dropped.

### Size of rooms

- The size of a room is random: from that of the rooms of the proof of concept up to twice their ground area, which is about 1.4 times their width and depth.
- It does not depend on the floor: a small room may be met deep down, and a large one early.
- It is drawn when the room is generated, then committed with it. The stock covers the whole range evenly.
- Pits, blocks, props and spawns grow in number with the area, so that a large room is not an empty one. Enemies do not: the floor alone decides them.
- In a room larger than the view, a mark at the edge of the screen shows where enemies out of sight are.

### Death and gates

- Death ends the run: hero, equipment and hacksilver are lost, ashes are kept. Giving up counts as a death.
- Beating the boss of a stretch opens the gate of the next one for good, and a run may start from any open gate ([0005](adr/0005-a-run-may-start-from-any-open-gate.md)).
- A gate gives all the attribute points of the floors skipped (20 per stretch) and 60 % of the hacksilver usually won there, to spend in a wider starting shop. It gives no ashes.

### Victory

Beating Hel on the hundredth floor sets the hero free and ends their story. The true ending asks for all four heroes to escape.

## The hero

### Attributes

| Attribute | What it does |
| --- | --- |
| Strength | damage of strength weapons, push, health |
| Speed | movement, pace of the attack, recharge and damage of the dash |
| Dexterity | damage of dexterity weapons, critical hits |
| Magic | damage of magic weapons; power, radius and recharge of the special |

A hero starts with 8 in the main attribute of their class and 4 in the others, then places 2 points freely at each halt. There are no experience points.

### Classes

| Class | Main attribute | Special |
| --- | --- | --- |
| Berserker | Strength | a blow all around |
| Scout | Speed | a flash across the room that hurts everything on its line |
| Hunter | Dexterity | a fan of arrows |
| Völva | Magic | a circle of runes on the ground that hurts and slows for a few seconds |

### Weapons

One weapon at a time. It decides the attack: chain, reach, arc, pace, melee or ranged. The dash is the same for all, and the controls stay one stick and three buttons ([0001](adr/0001-touch-first-for-an-action-game.md)).

| Weapon | Attribute | Berserker | Scout | Hunter | Völva |
| --- | --- | --- | --- | --- | --- |
| Two-handed axe | Strength | open | | | |
| Sword | Strength | open | open | | open |
| Spear | Dexterity | unlock | unlock | unlock | |
| Daggers | Dexterity | | open | open | unlock |
| Bow | Dexterity | | | open | |
| Rune staff | Magic | | | | open |

Arrows of the bow hurt less up close and stop no one there, so distance has to be kept.

*Open* weapons are there from the first run; the others are unlocked with ashes.

## Equipment

- Four slots: weapon, armour (damage taken), boots (movement and dash), amulet (special and healing).
- No inventory: a new piece replaces the old one, sold back at half its price.
- The level of a piece sets its figures, and its rarity how many effects it carries: none, one or two. An upgrade raises the level by one.
- Effects come from the sixteen upgrades of the former game, each tied to one or two slots.
- At first, about one offered piece in three carries one effect, and few carry two. Both become more common with floors.

### Floor items

- They act by themselves as soon as they are picked up, take no slot, add up, and are gone at the halt.
- They are stronger than lasting equipment on purpose: a burning blade, a shield that absorbs three blows, a dash that freezes.
- They come from the rewards of rooms, and from a chest in about one room out of three.

### Elements

Effects and most floor items carry fire, frost, lightning or blood. An element leaves a mark on the enemy for three seconds. It comes from the attack, the special, the dash or, around the hero, from a blow taken. Equipment gives a build its direction, and floor items its peaks.

| Element | What its mark does |
| --- | --- |
| Fire | burns little by little |
| Frost | slows |
| Lightning | makes blows hurt more |
| Blood | gives back a little health when the enemy dies |

A second element on the same enemy uses up both marks and triggers a combination. The enemy then takes no mark for two seconds.

| Combination | Elements | What it does |
| --- | --- | --- |
| Shatter | frost, lightning | hurts all enemies nearby |
| Wildfire | fire, lightning | leaps to three others, which catch fire |
| Thermal shock | fire, frost | hurts one enemy very much |
| Boiling blood | fire, blood | takes a share of the health of the enemy, up to a limit |
| Frozen blood | frost, blood | holds the enemy still, or hurts a boss more |
| Siphon | lightning, blood | gives health back to the hero |

## Money and rewards

Two moneys that never pay for the same things ([0006](adr/0006-hacksilver-and-ashes-stay-apart.md)):

| | Hacksilver | Ashes |
| --- | --- | --- |
| Earned | enemies, rooms | finished floors, and above all bosses; more when deeper |
| Spent | halts | refuge |
| At death | lost | kept |

- A run starts with 100 hacksilver, whatever the class. A simple weapon costs 40 to 70 and another simple piece 20 to 40. The weapon is mandatory, and what is left is kept.
- Doors show the reward of the next room: hacksilver, a heal, or one floor item picked among three.
- Ashes are credited as soon as the last fight of a floor is won, so that closing the game loses none.

### The halt

One screen between two floors, in this order:

1. The hero recovers 30 % of their health, which otherwise carries over from room to room.
2. The player places 2 attribute points.
3. The shop offers three pieces the class can use, the upgrade of a piece worn, and a full heal whose price rises with the floor. Offers can be drawn again, at a price that doubles each time within a halt.

## Difficulty

- **Figures**: health and damage of enemies rise with each floor, so that a room keeps lasting about one minute.
- **Waves**: more numerous and more mixed, up to about floor 30.
- **Novelty**: each stretch from the second brings one new enemy or variant, and every stretch has its own scenery.
- Warnings never become shorter than what can be read under two thumbs.

### Enemies

The first stretch keeps the rusher, the shooter and the brute. The nine others bring four new enemies (summoner, shield bearer, bomber, teleporting wraith) and five variants of existing ones, told apart by colour and outline.

So that a stretch does not look like the one before, two of its ordinary enemies also get a look of their own: same rules, another model. A new enemy or a variant may come back in the waves of later stretches.

| Stretch | Place | Novelty | Ordinary enemies with a look of their own | Boss |
| --- | --- | --- | --- | --- |
| 1 | Gates of Helheim | | | Garm |
| 2 | Gjallarbrú, the bridge over Gjöll | shield bearer | oathbreaker (rusher), bridge watcher (shooter) | Módgud |
| 3 | Náströnd, the shore of corpses | venomous rusher | drowned (shooter), bloated (brute) | Nídhögg |
| 4 | Naglfar, the ship of nails | bomber | deckhand (rusher), oarsman (brute) | Hrym |
| 5 | The crags of the wind | gale shooter | plucked (rusher), crag breaker (brute) | Hræsvelg |
| 6 | Gnipahellir, the cave of Garm | summoner | whelp, a small hound (rusher), cave watcher (shooter) | Garm, unbound |
| 7 | The Iron Wood | iron brute | wolfskin (rusher), wood stalker (shooter) | Módgud, doubled |
| 8 | The roots of Yggdrasil | teleporting wraith | root seer (shooter), barkskin (brute) | Nídhögg, gorged |
| 9 | The frozen sea | frost rusher | ice watcher (shooter), rime brute (brute) | Hrym, rimed |
| 10 | Éljúdnir, the hall of Hel | hall brute | servant (rusher), hall guard (shooter) | Hel |

### Bosses

- Garm, the hound that guards Helheim, holds floor 10. Hel holds floor 100, in a form of her own.
- Five original bosses hold floors 10 to 50: Garm, Módgud the keeper of the bridge, Nídhögg the dragon that gnaws corpses, Hrym the giant at the helm of Naglfar, and Hræsvelg the giant eagle whose wings make the wind.
- The first four come back on floors 60 to 90 in a stronger form, with new attacks. Hræsvelg does not. With Hel, that makes ten.
- Their attacks share a few tools, each announced on the ground: a blow around or ahead, a charge, a leap, something thrown, a rain of blows, a pool that stays, a push. The wind of Hræsvelg is one of them: it throws the hero back, never through a wall nor into a pit.
- Beating a boss opens a rest and the next floor, but for Hel, who ends the run.

## Between runs

### The refuge

An illustrated screen, not a place to walk through. The player talks to its residents, spends ashes, and picks a class, a weapon and a gate.

Ashes buy:

- **Gifts**: health, starting attributes, a second dash, one revival per run.
- **Unlocks**: the spear, the daggers for the völva, four effects (riposte, leech, double dash, revival) and three floor items (storm rune, Fenrir's claw, Sleipnir's shoe).
- **Comfort**: more starting hacksilver, new draws of the offers at halts.

A gate that skips stretches first leads to a halt, where the hero places 20 points per stretch skipped and spends 60 % of the hacksilver usually won on the way, in a shop of eight offers. Skipped floors give no ashes.

The four classes can be played from the first run, each with two weapons. None has to be unlocked.

All gifts together at most double the power of a hero. The first stretch can be won without any by a good player, and in three to five runs by an average one.

### The story

- The four classes are four different dead people, each with a name, a past and a reason to escape.
- They died in the same winter, of the same lie. Yrsa, the völva, blessed a fleet she had seen sink, for a gold ring. Ulf, the berserker, sailed with it and killed his own brother in his rage. Svala, the scout, froze on her way to warn the village of Skarnes. Torleif, the hunter, drowned under the ice while feeding it, and left a daughter there.
- Each tells their past in three dialogues, after their first, third and sixth runs, to the resident closest to them.
- Three residents at first: a smith (unlocks and comfort), a keeper of the ashes (gifts) and Ratatoskr, the squirrel messenger (news and rumours). A resident with something to say is marked as such, and says one thing at each visit.
- Hel is the antagonist, and comments on deaths right after them, never from the refuge, which she cannot see.
- Dialogues of two to six lines, in French and English, which can be skipped. Facts trigger them: a first death, a boss beaten, a floor reached, a class played. None plays twice.

### Saving

- Everything stays on the device, without a server.
- The lasting profile is kept apart from the run. It is versioned, and migrated rather than dropped.
- The game asks the browser for persistent storage, invites the player to install it, and can export and import the profile as a file.

## Screens

- Five new ones: refuge, preparation of a run, halt, choice of a floor item, summary of a run.
- During a fight, the display adds the floor, the room (3/5), the hacksilver and the active floor items.
- New screens use the design system of `src/design`. Old ones move to it when they are touched.

## Playtest

- At each commit, a fixed sample: each delivered class with typical equipment, on floors 1, 5 and 10 of each stretch. Every room is tried on those of the first stretch, one out of ten on those of the others.
- Each night, a full trial: every floor and room of the first stretch with each weapon, many whole runs, then a sample of the other stretches and a few runs from each of their gates. It fails when a goal is missed.
- The simulated player checks that rooms can be won, that they last 30 to 90 seconds, and that classes stay within 25 % of each other.
- The 30 to 90 seconds are the average over the rooms of a floor, for each class and weapon. That average may be 25 % above that of the quickest, no more. Past the first stretch, where points and pieces add up, it may be 40 % above, and twice as long against a boss, whom some specials only hit once. A single room, larger or smaller than others, may go from 18 to 110.
- From the gate of a later stretch, 25 to 95 % of runs beat its boss.
- Whole climbs of the first stretch: 35 to 60 % are won, with 20 points at most between two classes, nearly none is lost on the first two floors, and most of the others end on floor 5 or later.
- Hacksilver: one to three pieces are bought or upgraded at each halt on average, and a full heal cannot be bought at every halt.
- Effects and combinations, each tried alone on floor 8: at least 70 % of fights are won with any of them, so that none is needed, and none spares much more health than the usual mix, so that none is enough.
- The simulated player is no human. It never tires and sees the whole room, but notices warnings late, and later still when several come at once. It uses its dash only to dodge and never retreats to rest, but steps back with the bow when an enemy comes close. Its figures compare floors, classes and weapons; how hard the game feels is told by people playing it.

## Deliveries

Each one can be played on its own, and is split into [tickets](solo-mode-tickets.md).

1. **The climb**: floors, difficulty, halts, attribute points, hacksilver. Berserker with sword and axe, floors 1 to 10, Garm.
2. **Classes**: scout, hunter and völva with their open weapons, one at a time. The berserker is alone until then, while the loop is proved.
3. **Equipment**: slots, rarities, effects, floor items, elements and combinations.
4. **The refuge**: ashes, gifts, unlocks, gates, profile with export and import.
5. **The story**: residents, dialogues, comments of Hel.
6. **Stretches 2 to 10**, one at a time: enemies, scenery, boss.

Models are made in batches alongside, each one ahead of the ticket that uses it.

## Left out for now

- Oaths: handicaps chosen after a victory, in exchange for more ashes.
- Choices in dialogues and bonds with residents.
- An online account.
- A refuge in 3D.
