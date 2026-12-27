import type { Attribute, Figure } from '../shared/world/attributes.ts'
import type { BossName } from '../shared/world/bosses.ts'
import type { ClassName } from '../shared/world/classes.ts'
import type { Foe } from '../shared/world/state.ts'
import type { UpgradeId } from '../shared/world/upgrades.ts'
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
  figures: Record<Figure, string>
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
  upgrades: Record<UpgradeId, { name: string; effect: string }>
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
  preparationNote: "Choisissez votre classe et sa première arme : ce qu'il vous reste d'argent haché vous suivra.",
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
  upgrades: {
    sharp: { name: 'Lame affûtée', effect: "+25 % de dégâts d'attaque" },
    swift: { name: 'Main leste', effect: "+20 % de vitesse d'attaque" },
    long: { name: 'Longue lame', effect: "+20 % de portée d'attaque" },
    finisher: { name: 'Coup de grâce', effect: '+80 % de dégâts au troisième coup' },
    wide: { name: 'Grand cercle', effect: '+30 % de rayon de la spéciale' },
    quick: { name: 'Second souffle', effect: '−30 % de recharge de la spéciale' },
    heavy: { name: 'Onde lourde', effect: '+50 % de dégâts de la spéciale' },
    leech: { name: 'Moisson', effect: 'La spéciale rend 3 PV par ennemi touché' },
    double: { name: 'Double dash', effect: '+1 dash en réserve' },
    piercing: { name: 'Dash tranchant', effect: 'Le dash blesse les ennemis traversés' },
    fleet: { name: 'Pied léger', effect: '+12 % de vitesse' },
    riposte: { name: 'Riposte', effect: '+60 % de dégâts juste après un dash' },
    vigour: { name: 'Vigueur', effect: '+25 PV maximum' },
    armour: { name: 'Cuirasse', effect: '−15 % de dégâts subis' },
    thirst: { name: 'Soif', effect: '+2 PV par ennemi vaincu' },
    revival: { name: 'Sursaut', effect: 'Survivez une fois à la mort' },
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
  preparationNote: 'Choose your class and its first weapon: the hacksilver left goes with you.',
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
  upgrades: {
    sharp: { name: 'Sharp blade', effect: '+25% attack damage' },
    swift: { name: 'Swift hand', effect: '+20% attack speed' },
    long: { name: 'Long blade', effect: '+20% attack reach' },
    finisher: { name: 'Finisher', effect: '+80% damage on the third blow' },
    wide: { name: 'Wide circle', effect: '+30% special radius' },
    quick: { name: 'Second wind', effect: '−30% special recharge' },
    heavy: { name: 'Heavy wave', effect: '+50% special damage' },
    leech: { name: 'Harvest', effect: 'The special gives back 3 HP per enemy hit' },
    double: { name: 'Double dash', effect: '+1 dash in store' },
    piercing: { name: 'Cutting dash', effect: 'The dash hurts enemies it goes through' },
    fleet: { name: 'Light foot', effect: '+12% speed' },
    riposte: { name: 'Riposte', effect: '+60% damage right after a dash' },
    vigour: { name: 'Vigour', effect: '+25 maximum HP' },
    armour: { name: 'Breastplate', effect: '−15% damage taken' },
    thirst: { name: 'Thirst', effect: '+2 HP per enemy beaten' },
    revival: { name: 'Last stand', effect: 'Survive death once' },
  },
}

export const T: Texts = navigator.language.toLowerCase().startsWith('fr') ? fr : en
