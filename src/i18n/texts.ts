import type { Attribute } from '../shared/world/attributes.ts'
import type { BossName } from '../shared/world/bosses.ts'
import type { ClassName } from '../shared/world/classes.ts'
import type { EffectId } from '../shared/world/effects.ts'
import type { CombinationName, Element, Trigger } from '../shared/world/elements.ts'
import type { Rarity, WornSlot } from '../shared/world/equipment.ts'
import type { ItemId } from '../shared/world/items.ts'
import type { Foe } from '../shared/world/state.ts'
import type { StatName } from '../shared/world/stats.ts'
import type { WeaponName } from '../shared/world/weapons.ts'

interface Texts {
  locale: string
  start: string
  resume: string
  restart: string
  resumeRun: (place: string) => string
  quit: string
  saveAndQuit: string
  saveNote: string
  giveUp: string
  giveUpAsk: string
  giveUpWarning: string
  keepFighting: string
  preparation: string
  preparationNote: string
  classTitle: string
  // Their way to fight, and their special.
  classes: Record<ClassName, { name: string; text: string }>
  classChosen: string
  firstWeapon: string
  weapons: Record<WeaponName, { name: string; text: string }>
  weaponChosen: string
  weaponNeeded: string
  giveBack: string
  blowDamage: string
  chainTime: string
  reach: string
  startRun: string
  back: string
  replaceAsk: string
  replaceWarning: (place: string) => string
  replace: string
  paused: string
  won: string
  lost: string
  abandoned: string
  trialWon: string
  bossBeaten: (boss: string) => string
  gaveUp: string
  slainBy: Record<Foe, string>
  again: string
  title: string
  tagline: string
  keys: string
  sound: string
  mute: string
  place: (floor: number, room: number, rooms: number) => string
  haltPlace: (floor: number) => string
  halt: string
  floorDone: (floor: number) => string
  health: string
  rested: (share: string) => string
  attributesTitle: string
  pointsLeft: (points: number) => string
  pointsPlaced: string
  pointsNote: string
  addPoint: (attribute: string) => string
  takePoint: (attribute: string) => string
  confirmPoints: string
  climbTo: (floor: number) => string
  hacksilver: string
  held: (amount: string) => string
  fullHeal: string
  price: (price: string) => string
  priceAndLeft: (price: string, left: string) => string
  buy: string
  alreadyHealthy: string
  missing: (amount: string) => string
  attributes: Record<Attribute, string>
  figures: Record<StatName, string>
  bossPlace: (floor: number, boss: string) => string
  // Their name, and how they are presented.
  bosses: Record<BossName, { name: string; title: string }>
  wave: (wave: number, waves: number) => string
  doors: string
  attack: string
  special: string
  dash: string
  pause: string
  time: string
  kills: string
  hero: string
  weapon: string
  noDraft: string
  equipment: string
  pieces: Record<WornSlot, { name: string; text: string }>
  nothingWorn: string
  level: (level: number) => string
  rarities: Record<Rarity, string>
  simplePieces: string
  offersTitle: string
  offersNote: string
  resale: (amount: string, price: string) => string
  instead: (piece: string) => string
  sold: string
  gain: (amount: string) => string
  redraw: string
  redrawNote: string
  upgradesTitle: string
  upgradesNote: string
  upgrade: string
  effects: Record<EffectId, { name: string; effect: string }>
  items: Record<ItemId, { name: string; effect: string }>
  itemsTitle: string
  itemsNote: string
  pickItem: string
  shieldLeft: (blows: number) => string
  chest: string
  chestFound: (item: string) => string
  elements: Record<Element, { name: string; effect: string }>
  // What puts an element on enemies.
  carries: Record<Trigger, (element: string) => string>
  combinationsTitle: string
  combinationsNote: string
  combinations: Record<CombinationName, { name: string; effect: string }>
}

const fr: Texts = {
  locale: 'fr',
  start: 'Nouvelle run',
  resume: 'Reprendre',
  restart: 'Recommencer',
  resumeRun: (place) => `Reprendre (${place})`,
  quit: 'Quitter',
  saveAndQuit: 'Sauvegarder et quitter',
  saveNote: 'La run est sauvegardée : elle reprendra au début de cette salle.',
  giveUp: 'Abandonner la run',
  giveUpAsk: 'Abandonner la run ?',
  giveUpWarning: 'Elle prendra fin ici, comme après une mort, et ne pourra pas être reprise.',
  keepFighting: 'Continuer',
  preparation: 'Préparation',
  preparationNote: "Choisissez votre classe, son arme et de quoi la protéger : ce qu'il vous reste d'argent haché vous suivra.",
  classTitle: 'Classe',
  classes: {
    berserker: { name: 'Berserker', text: 'Robuste, au plus près des ennemis. Spéciale : un coup qui frappe tout autour.' },
    scout: { name: 'Éclaireur', text: 'Vif et insaisissable. Spéciale : un éclair qui traverse la salle et blesse tout sur sa ligne.' },
    hunter: { name: 'Chasseur', text: 'Précis, souvent critique, à bonne distance. Spéciale : un éventail de flèches qui transpercent.' },
    volva: { name: 'Völva', text: 'Magicienne des runes. Spéciale : un cercle au sol qui blesse et ralentit pendant quelques secondes.' },
  },
  classChosen: 'Choisi',
  firstWeapon: 'Première arme',
  weapons: {
    sword: { name: 'Épée', text: 'Rapide : trois coups enchaînés, qui laissent rarement à découvert.' },
    axe: { name: 'Hache à deux mains', text: 'Lente et puissante : elle fauche de loin, et son second coup interrompt même les brutes.' },
    daggers: { name: 'Dagues', text: 'Les plus rapides, au contact. Leur troisième coup repousse et interrompt même les brutes.' },
    bow: {
      name: 'Arc',
      text: "Vise seul, à distance ; sa troisième flèche transperce et interrompt. De près, ses flèches blessent moins et n'arrêtent personne.",
    },
    'rune-staff': { name: 'Bâton runique', text: 'Deux larges balayages, puis une rune qui traverse tous les ennemis devant vous.' },
  },
  weaponChosen: 'Choisie',
  weaponNeeded: 'Choisissez une arme',
  giveBack: 'Rendre',
  blowDamage: 'Dégâts des coups',
  chainTime: "Durée de l'enchaînement",
  reach: 'Portée maximale',
  startRun: 'Commencer la run',
  back: 'Retour',
  replaceAsk: 'Remplacer la run en cours\u00a0?',
  replaceWarning: (place) => `Votre run sauvegardée (${place}) sera perdue et ne pourra plus être reprise.`,
  replace: 'Remplacer',
  paused: 'Pause',
  won: 'Victoire',
  lost: 'Vous êtes mort',
  abandoned: 'Run abandonnée',
  trialWon: 'Salle terminée',
  bossBeaten: (boss) => `${boss} est tombé : la voie est libre.`,
  gaveUp: 'Helheim garde ses morts, cette fois encore.',
  slainBy: {
    rusher: 'Un assaillant vous a achevé.',
    shooter: 'Un tireur vous a achevé.',
    brute: 'Une brute vous a achevé.',
    garm: 'Garm vous a achevé.',
  },
  again: 'Rejouer',
  title: 'Helheim break',
  tagline: 'Dix étages, Garm aux aguets, une seule vie pour fuir Helheim.',
  keys: 'WASD (ZQSD) ou flèches : bouger · Clic ou J : attaque · Clic droit ou K : spéciale · Espace : dash · Échap : pause',
  sound: 'Activer le son',
  mute: 'Couper le son',
  place: (floor, room, rooms) => `Étage ${floor} · ${room}/${rooms}`,
  haltPlace: (floor) => `halte après l'étage ${floor}`,
  halt: 'Halte',
  floorDone: (floor) => `Étage ${floor} terminé`,
  health: 'Santé',
  rested: (share) => `Ce repos vous a rendu jusqu'à ${share} de votre santé.`,
  attributesTitle: 'Attributs',
  pointsLeft: (points) => (points > 1 ? `${points} points à placer` : `${points} point à placer`),
  pointsPlaced: 'Tous les points sont placés',
  pointsNote: 'Essayez librement : un point peut être repris tant que vous ne confirmez pas.',
  addPoint: (attribute) => `Ajouter un point : ${attribute}`,
  takePoint: (attribute) => `Reprendre un point : ${attribute}`,
  confirmPoints: 'Confirmer',
  climbTo: (floor) => `Monter à l'étage ${floor}`,
  hacksilver: 'Argent haché',
  held: (amount) => `${amount} en réserve`,
  fullHeal: 'Soin complet',
  price: (price) => `Prix : ${price}`,
  priceAndLeft: (price, left) => `Prix : ${price} · il vous restera ${left}`,
  buy: 'Acheter',
  alreadyHealthy: 'Santé déjà au maximum',
  missing: (amount) => `Il vous manque ${amount}`,
  attributes: { strength: 'Force', speed: 'Vitesse', dexterity: 'Dextérité', magic: 'Magie' },
  figures: {
    damage: "Dégâts de l'attaque",
    maxHealth: 'Santé maximale',
    push: 'Recul des ennemis',
    haste: "Rythme de l'attaque",
    speed: 'Déplacement',
    dashRecharge: 'Recharge du dash',
    dashDamage: 'Dégâts du dash',
    critical: 'Chances de coup critique',
    criticalDamage: "Dégâts d'un coup critique",
    special: 'Dégâts de la spéciale',
    radius: 'Rayon de la spéciale',
    recharge: 'Recharge de la spéciale',
    finisher: "Dégâts du dernier coup de l'enchaînement",
    reach: "Portée de l'attaque",
    leech: 'Santé rendue par ennemi touché par la spéciale',
    dashes: 'Dashs en réserve',
    riposte: 'Dégâts juste après un dash',
    taken: 'Dégâts subis',
    perKill: 'Santé rendue par ennemi vaincu',
    revives: 'Retours à la vie',
    healing: 'Effet des soins des salles',
  },
  bossPlace: (floor, boss) => `Étage ${floor} · ${boss}`,
  bosses: { garm: { name: 'Garm', title: 'Garm, le chien de Helheim' } },
  wave: (wave, waves) => `Vague ${wave}/${waves}`,
  doors: 'Prenez une porte',
  attack: 'Attaque',
  special: 'Spéciale',
  dash: 'Dash',
  pause: 'Pause',
  time: 'Temps',
  kills: 'Ennemis vaincus',
  hero: 'Votre héros',
  weapon: 'Arme',
  noDraft: "Aucune salle à essayer : lancez l'essai depuis l'éditeur.",
  equipment: 'Équipement',
  pieces: {
    armour: { name: 'Armure', text: 'Réduit les dégâts subis.' },
    boots: { name: 'Bottes', text: 'Pressent le pas, et rendent le dash plus prompt et plus tranchant.' },
    amulet: { name: 'Amulette', text: 'Renforce la spéciale et les soins trouvés dans les salles.' },
  },
  nothingWorn: 'Rien de porté',
  level: (level) => `Niveau ${level}`,
  rarities: { simple: 'Simple', rare: 'Rare', epic: 'Épique' },
  simplePieces: 'Pièces simples',
  offersTitle: 'À vendre',
  offersNote: 'Une nouvelle pièce remplace celle que vous portez, reprise à moitié prix.',
  resale: (amount, price) => `${amount} de reprise, sur un prix de ${price}`,
  instead: (piece) => `À la place de : ${piece}`,
  sold: 'Vendu',
  gain: (amount) => `Vous recevrez ${amount}`,
  redraw: "Renouveler l'étal",
  redrawNote: "Le prix double à chaque fois, jusqu'à la prochaine halte.",
  upgradesTitle: 'Améliorer ce que vous portez',
  upgradesNote: 'Un niveau de plus, sans toucher aux effets.',
  upgrade: 'Améliorer',
  effects: {
    sharp: { name: 'Lame affûtée', effect: "+12 % de dégâts d'attaque" },
    swift: { name: 'Main leste', effect: "+10 % de vitesse d'attaque" },
    long: { name: 'Longue lame', effect: "+15 % de portée d'attaque" },
    finisher: { name: 'Coup de grâce', effect: "+30 % de dégâts au dernier coup de l'enchaînement" },
    wide: { name: 'Grand cercle', effect: '+25 % de rayon de la spéciale' },
    quick: { name: 'Second souffle', effect: '−20 % de recharge de la spéciale' },
    heavy: { name: 'Onde lourde', effect: '+30 % de dégâts de la spéciale' },
    leech: { name: 'Moisson', effect: 'La spéciale rend 1 PV par ennemi touché' },
    double: { name: 'Double dash', effect: '+1 dash en réserve' },
    piercing: { name: 'Dash tranchant', effect: 'Le dash blesse bien plus les ennemis traversés' },
    fleet: { name: 'Pied léger', effect: '+10 % de vitesse' },
    riposte: { name: 'Riposte', effect: '+40 % de dégâts juste après un dash' },
    vigour: { name: 'Vigueur', effect: '+20 PV maximum' },
    armour: { name: 'Cuirasse', effect: '−12 % de dégâts subis' },
    thirst: { name: 'Soif', effect: '+0,5 PV par ennemi vaincu' },
    revival: { name: 'Sursaut', effect: 'Survivez une fois à la mort' },
  },
  items: {
    'burning-blade': { name: 'Lame ardente', effect: "+25 % de dégâts d'attaque" },
    'thunder-gauntlets': { name: 'Gantelets de tonnerre', effect: "+25 % de vitesse d'attaque" },
    'blood-cup': { name: 'Coupe de sang', effect: '+1,5 PV par ennemi vaincu' },
    'frost-boots': { name: 'Bottes de givre', effect: 'Le dash fauche les ennemis traversés' },
    'ice-crown': { name: 'Couronne de glace', effect: '+50 % de rayon de la spéciale' },
    'storm-rune': { name: "Rune d'orage", effect: '−40 % de recharge de la spéciale' },
    'fenrir-claw': { name: 'Griffe de Fenrir', effect: '+80 % de dégâts de la spéciale' },
    'ember-cloak': { name: 'Manteau de braises', effect: '−30 % de dégâts subis' },
    'raven-eye': { name: 'Œil de corbeau', effect: '+20 % de chances de coup critique' },
    'sleipnir-shoe': { name: 'Fer de Sleipnir', effect: '+1 dash en réserve, +15 % de vitesse' },
    'oak-shield': { name: 'Écu de chêne', effect: 'Absorbe les trois prochains coups' },
  },
  itemsTitle: "Objets d'étage",
  itemsNote: "Ils s'additionnent, et disparaissent à la halte.",
  pickItem: 'Choisissez un objet',
  shieldLeft: (blows) => (blows > 1 ? `Bouclier : encore ${blows} coups` : `Bouclier : encore ${blows} coup`),
  chest: 'Ouvrez le coffre',
  chestFound: (item) => `Dans le coffre : ${item}`,
  elements: {
    fire: { name: 'Feu', effect: 'brûle peu à peu' },
    frost: { name: 'Givre', effect: 'ralentit' },
    lightning: { name: 'Foudre', effect: 'expose aux coups' },
    blood: { name: 'Sang', effect: 'rend un peu de santé à la mort' },
  },
  carries: {
    attack: (element) => `${element}, par l'attaque`,
    special: (element) => `${element}, par la spéciale`,
    dash: (element) => `${element}, par le dash`,
    hurt: (element) => `${element}, sur ceux qui vous entourent quand vous êtes touché`,
  },
  combinationsTitle: 'Combinaisons',
  combinationsNote: 'Deux éléments sur un même ennemi se combinent.',
  combinations: {
    shatter: { name: 'Éclats de givre', effect: 'blessent tous les ennemis proches' },
    wildfire: { name: 'Traînée de feu', effect: "saute d'un ennemi à l'autre" },
    thermal: { name: 'Choc thermique', effect: 'frappe très fort un seul ennemi' },
    boil: { name: 'Sang bouillant', effect: "retire une part de la santé de l'ennemi" },
    hold: { name: 'Sang glacé', effect: "fige l'ennemi sur place" },
    drain: { name: 'Foudre vorace', effect: 'vous rend de la santé' },
  },
}

const en: Texts = {
  locale: 'en',
  start: 'New run',
  resume: 'Resume',
  restart: 'Start over',
  resumeRun: (place) => `Resume (${place})`,
  quit: 'Quit',
  saveAndQuit: 'Save and quit',
  saveNote: 'The run is saved: it will go on from the start of this room.',
  giveUp: 'Give up the run',
  giveUpAsk: 'Give up the run?',
  giveUpWarning: 'It will end here, as after a death, and cannot be resumed.',
  keepFighting: 'Keep going',
  preparation: 'Preparation',
  preparationNote: 'Choose your class, its weapon and what protects it: the hacksilver left goes with you.',
  classTitle: 'Class',
  classes: {
    berserker: { name: 'Berserker', text: 'Sturdy, and up close with enemies. Special: a blow that strikes all around.' },
    scout: { name: 'Scout', text: 'Swift and hard to catch. Special: a flash across the room that hurts everything on its line.' },
    hunter: { name: 'Hunter', text: 'Accurate, often critical, at a good distance. Special: a fan of piercing arrows.' },
    volva: { name: 'Völva', text: 'Wields the magic of runes. Special: a circle on the ground that hurts and slows for a few seconds.' },
  },
  classChosen: 'Chosen',
  firstWeapon: 'First weapon',
  weapons: {
    sword: { name: 'Sword', text: 'Quick: a chain of three blows that seldom leaves you open.' },
    axe: { name: 'Two-handed axe', text: 'Slow and strong: it mows from afar, and its second blow interrupts even brutes.' },
    daggers: { name: 'Daggers', text: 'The quickest, up close. Their third blow pushes away and interrupts even brutes.' },
    bow: {
      name: 'Bow',
      text: 'Aims by itself, at a distance; its third arrow pierces and interrupts. Up close, arrows hurt less and stop no one.',
    },
    'rune-staff': { name: 'Rune staff', text: 'Two wide sweeps, then a rune that goes through every enemy ahead.' },
  },
  weaponChosen: 'Chosen',
  weaponNeeded: 'Choose a weapon',
  giveBack: 'Give back',
  blowDamage: 'Damage of blows',
  chainTime: 'Length of the chain',
  reach: 'Longest reach',
  startRun: 'Start the run',
  back: 'Back',
  replaceAsk: 'Replace the current run?',
  replaceWarning: (place) => `Your saved run (${place}) will be lost and cannot be resumed.`,
  replace: 'Replace',
  paused: 'Paused',
  won: 'Victory',
  lost: 'You died',
  abandoned: 'Run given up',
  trialWon: 'Room cleared',
  bossBeaten: (boss) => `${boss} has fallen: the way is clear.`,
  gaveUp: 'Helheim keeps its dead, once more.',
  slainBy: {
    rusher: 'A rusher finished you off.',
    shooter: 'A shooter finished you off.',
    brute: 'A brute finished you off.',
    garm: 'Garm finished you off.',
  },
  again: 'Play again',
  title: 'Helheim break',
  tagline: 'Ten floors, Garm on the watch, a single life to flee Helheim.',
  keys: 'WASD or arrows: move · Click or J: attack · Right click or K: special · Space: dash · Escape: pause',
  sound: 'Turn the sound on',
  mute: 'Turn the sound off',
  place: (floor, room, rooms) => `Floor ${floor} · ${room}/${rooms}`,
  haltPlace: (floor) => `halt after floor ${floor}`,
  halt: 'Halt',
  floorDone: (floor) => `Floor ${floor} cleared`,
  health: 'Health',
  rested: (share) => `This rest gave you back up to ${share} of your health.`,
  attributesTitle: 'Attributes',
  pointsLeft: (points) => (points > 1 ? `${points} points to place` : `${points} point to place`),
  pointsPlaced: 'Every point is placed',
  pointsNote: 'Try freely: a point can be taken back until you confirm.',
  addPoint: (attribute) => `Add a point: ${attribute}`,
  takePoint: (attribute) => `Take a point back: ${attribute}`,
  confirmPoints: 'Confirm',
  climbTo: (floor) => `Climb to floor ${floor}`,
  hacksilver: 'Hacksilver',
  held: (amount) => `${amount} held`,
  fullHeal: 'Full heal',
  price: (price) => `Price: ${price}`,
  priceAndLeft: (price, left) => `Price: ${price} · ${left} will be left`,
  buy: 'Buy',
  alreadyHealthy: 'Already at full health',
  missing: (amount) => `You are ${amount} short`,
  attributes: { strength: 'Strength', speed: 'Speed', dexterity: 'Dexterity', magic: 'Magic' },
  figures: {
    damage: 'Attack damage',
    maxHealth: 'Maximum health',
    push: 'Push on enemies',
    haste: 'Attack pace',
    speed: 'Movement',
    dashRecharge: 'Dash recharge',
    dashDamage: 'Dash damage',
    critical: 'Critical hit chance',
    criticalDamage: 'Critical hit damage',
    special: 'Special damage',
    radius: 'Special radius',
    recharge: 'Special recharge',
    finisher: 'Damage of the last blow of a chain',
    reach: 'Attack reach',
    leech: 'Health back per enemy hit by the special',
    dashes: 'Dashes in store',
    riposte: 'Damage right after a dash',
    taken: 'Damage taken',
    perKill: 'Health back per enemy beaten',
    revives: 'Returns to life',
    healing: 'Strength of heals in rooms',
  },
  bossPlace: (floor, boss) => `Floor ${floor} · ${boss}`,
  bosses: { garm: { name: 'Garm', title: 'Garm, hound of Helheim' } },
  wave: (wave, waves) => `Wave ${wave}/${waves}`,
  doors: 'Take a door',
  attack: 'Attack',
  special: 'Special',
  dash: 'Dash',
  pause: 'Pause',
  time: 'Time',
  kills: 'Enemies beaten',
  hero: 'Your hero',
  weapon: 'Weapon',
  noDraft: 'No room to try: start the trial from the editor.',
  equipment: 'Equipment',
  pieces: {
    armour: { name: 'Armour', text: 'Lowers the damage taken.' },
    boots: { name: 'Boots', text: 'Quicken the pace, and make the dash readier and sharper.' },
    amulet: { name: 'Amulet', text: 'Strengthens the special and the heals found in rooms.' },
  },
  nothingWorn: 'Nothing worn',
  level: (level) => `Level ${level}`,
  rarities: { simple: 'Simple', rare: 'Rare', epic: 'Epic' },
  simplePieces: 'Simple pieces',
  offersTitle: 'For sale',
  offersNote: 'A new piece replaces the one you wear, which is taken back at half its price.',
  resale: (amount, price) => `${amount} taken off a price of ${price}`,
  instead: (piece) => `In place of: ${piece}`,
  sold: 'Sold',
  gain: (amount) => `You will receive ${amount}`,
  redraw: 'Renew the stall',
  redrawNote: 'The price doubles each time, until the next halt.',
  upgradesTitle: 'Upgrade what you wear',
  upgradesNote: 'One more level, with the same effects.',
  upgrade: 'Upgrade',
  effects: {
    sharp: { name: 'Sharp blade', effect: '+12% attack damage' },
    swift: { name: 'Swift hand', effect: '+10% attack speed' },
    long: { name: 'Long blade', effect: '+15% attack reach' },
    finisher: { name: 'Finisher', effect: '+30% damage on the last blow of a chain' },
    wide: { name: 'Wide circle', effect: '+25% special radius' },
    quick: { name: 'Second wind', effect: '−20% special recharge' },
    heavy: { name: 'Heavy wave', effect: '+30% special damage' },
    leech: { name: 'Harvest', effect: 'The special gives back 1 HP per enemy hit' },
    double: { name: 'Double dash', effect: '+1 dash in store' },
    piercing: { name: 'Cutting dash', effect: 'The dash hurts enemies it goes through much more' },
    fleet: { name: 'Light foot', effect: '+10% speed' },
    riposte: { name: 'Riposte', effect: '+40% damage right after a dash' },
    vigour: { name: 'Vigour', effect: '+20 maximum HP' },
    armour: { name: 'Breastplate', effect: '−12% damage taken' },
    thirst: { name: 'Thirst', effect: '+0.5 HP per enemy beaten' },
    revival: { name: 'Last stand', effect: 'Survive death once' },
  },
  items: {
    'burning-blade': { name: 'Burning blade', effect: '+25% attack damage' },
    'thunder-gauntlets': { name: 'Thunder gauntlets', effect: '+25% attack speed' },
    'blood-cup': { name: 'Blood cup', effect: '+1.5 HP per enemy beaten' },
    'frost-boots': { name: 'Frost boots', effect: 'The dash mows down the enemies it goes through' },
    'ice-crown': { name: 'Ice crown', effect: '+50% special radius' },
    'storm-rune': { name: 'Storm rune', effect: '−40% special recharge' },
    'fenrir-claw': { name: "Fenrir's claw", effect: '+80% special damage' },
    'ember-cloak': { name: 'Ember cloak', effect: '−30% damage taken' },
    'raven-eye': { name: "Raven's eye", effect: '+20% critical hit chance' },
    'sleipnir-shoe': { name: "Sleipnir's shoe", effect: '+1 dash in store, +15% speed' },
    'oak-shield': { name: 'Oak shield', effect: 'Absorbs the next three blows' },
  },
  itemsTitle: 'Floor items',
  itemsNote: 'They add up, and are gone at the halt.',
  pickItem: 'Pick an item',
  shieldLeft: (blows) => (blows > 1 ? `Shield: ${blows} blows left` : `Shield: ${blows} blow left`),
  chest: 'Open the chest',
  chestFound: (item) => `In the chest: ${item}`,
  elements: {
    fire: { name: 'Fire', effect: 'burns little by little' },
    frost: { name: 'Frost', effect: 'slows down' },
    lightning: { name: 'Lightning', effect: 'lays open to blows' },
    blood: { name: 'Blood', effect: 'gives back a little health on death' },
  },
  carries: {
    attack: (element) => `${element}, by the attack`,
    special: (element) => `${element}, by the special`,
    dash: (element) => `${element}, by the dash`,
    hurt: (element) => `${element}, on those around you when you are hit`,
  },
  combinationsTitle: 'Combinations',
  combinationsNote: 'Two elements on the same enemy combine.',
  combinations: {
    shatter: { name: 'Shatter', effect: 'hurts every enemy nearby' },
    wildfire: { name: 'Wildfire', effect: 'leaps from enemy to enemy' },
    thermal: { name: 'Thermal shock', effect: 'strikes a single enemy very hard' },
    boil: { name: 'Boiling blood', effect: 'takes a share of the health of the enemy' },
    hold: { name: 'Frozen blood', effect: 'holds the enemy in place' },
    drain: { name: 'Siphon', effect: 'gives you back some health' },
  },
}

export const T: Texts = navigator.language.toLowerCase().startsWith('fr') ? fr : en
