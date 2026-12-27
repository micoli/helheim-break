import type { KeyAction } from '../game/keys.ts'
import type { Problem } from '../game/profileFile.ts'
import type { Trouble } from '../game/profileStore.ts'
import type { Resident, Voice } from '../shared/story/dialogues.ts'
import type { Attribute } from '../shared/world/attributes.ts'
import type { BossName } from '../shared/world/bosses.ts'
import type { ClassName } from '../shared/world/classes.ts'
import type { ComfortId } from '../shared/world/comforts.ts'
import type { EffectId } from '../shared/world/effects.ts'
import type { CombinationName, Element, Trigger } from '../shared/world/elements.ts'
import type { Rarity, WornSlot } from '../shared/world/equipment.ts'
import type { GiftId } from '../shared/world/gifts.ts'
import type { ItemId } from '../shared/world/items.ts'
import type { Foe } from '../shared/world/state.ts'
import type { StatName } from '../shared/world/stats.ts'
import type { WeaponName } from '../shared/world/weapons.ts'
import type { Channel } from '../sound/volumes.ts'

interface Texts {
  locale: 'fr' | 'en'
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
  // Given the names of the keys, empty where there is none.
  keys: (keys: Record<'move' | 'attack' | 'special' | 'dash', string>) => string
  settings: string
  settingsNote: string
  soundTitle: string
  soundOn: string
  volumes: Record<Channel, string>
  keysTitle: string
  keysNote: string
  keyActions: Record<KeyAction, string>
  keyNames: Record<string, string>
  keySlot: (action: string, slot: number, key: string) => string
  noKey: string
  pressKey: string
  resetKeys: string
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
  // From the first stretch to the last.
  stretches: readonly string[]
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
  refuge: string
  refugeNote: string
  enterRefuge: string
  backToHearth: string
  prepare: string
  places: Record<Resident | 'profile', { title: string; hint: string; note: string }>
  voices: Record<Voice, string>
  heroes: Record<ClassName, string>
  hasNews: string
  nextLine: string
  endTalk: string
  skipTalk: string
  lineOf: (line: number, lines: number) => string
  highestFloor: string
  deaths: string
  surrenders: string
  timesBeaten: (boss: string) => string
  runsAs: (hero: string) => string
  ashesHeld: (amount: string) => string
  ashesEarned: string
  ashPrice: (price: string) => string
  steps: (held: number, most: number) => string
  owned: string
  gifts: Record<GiftId, { name: string; text: string }>
  comfortsTitle: string
  comforts: Record<ComfortId, { name: string; text: string }>
  unlockKinds: Record<'weapon' | 'effect' | 'item', string>
  // The slots an effect may be met on, then the classes that can use a weapon.
  foundOn: (slots: string) => string
  usedBy: (classes: string) => string
  freeRedraws: (left: number) => string
  gateTitle: string
  gateFloor: (floor: number) => string
  gateFirst: string
  gateGives: (points: number, hacksilver: string) => string
  gatePlace: (floor: number) => string
  gateHalt: string
  gateNote: (floor: number) => string
  troubles: Record<Trouble, { title: string; note: string }>
  exportTitle: string
  exportNote: string
  exportProfile: string
  importTitle: string
  importNote: string
  chooseFile: string
  fileHolds: (ashes: string) => string
  importProfile: string
  importAsk: string
  importWarning: (ashes: string) => string
  imported: string
  importProblems: Record<Problem, string>
  install: string
  installWhy: string
  installMenu: string
  installNow: string
  installLater: string
  newVersion: string
  newVersionLoad: string
  newVersionLater: string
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
    spear: { name: 'Lance', text: 'La plus longue des lames, droit devant. Son troisième coup interrompt même les brutes.' },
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
  bossBeaten: (boss) => `${boss} s'incline : la voie est libre.`,
  gaveUp: 'Helheim garde ses morts, cette fois encore.',
  slainBy: {
    rusher: 'Un assaillant vous a achevé.',
    shooter: 'Un tireur vous a achevé.',
    brute: 'Une brute vous a achevé.',
    'shield-bearer': 'Un porteur de bouclier vous a achevé.',
    'venom-rusher': 'Un assaillant venimeux vous a achevé.',
    bomber: 'Un lanceur de bombes vous a achevé.',
    'gale-shooter': 'Un tireur des vents vous a achevé.',
    summoner: 'Un invocateur vous a achevé.',
    'iron-brute': 'Une brute de fer vous a achevé.',
    wraith: 'Un spectre vous a achevé.',
    'frost-rusher': 'Un assaillant de givre vous a achevé.',
    'hall-brute': 'Un bourreau de Hel vous a achevé.',
    garm: 'Garm vous a achevé.',
    modgud: 'Módgud vous a achevé.',
    nidhogg: 'Nídhögg vous a achevé.',
    hrym: 'Hrym vous a achevé.',
    hraesvelg: 'Hræsvelg vous a achevé.',
    'garm-unbound': 'Garm, libre de sa chaîne, vous a achevé.',
    'modgud-doubled': 'Módgud et son reflet vous ont achevé.',
    'nidhogg-gorged': 'Nídhögg, repu, vous a achevé.',
    'hrym-rimed': 'Hrym, pris dans le givre, vous a achevé.',
    hel: "Hel vous a gardé auprès d'elle.",
  },
  again: 'Rejouer',
  title: 'Helheim break',
  tagline: 'Cent étages, dix gardiens, une seule vie pour fuir Helheim.',
  keys: ({ move, attack, special, dash }) =>
    [
      move && `${move} : bouger`,
      `Clic${attack && ` ou ${attack}`} : attaque`,
      `Clic droit${special && ` ou ${special}`} : spéciale`,
      dash && `${dash} : dash`,
      'Échap : pause',
    ]
      .filter(Boolean)
      .join(' · '),
  settings: 'Réglages',
  settingsNote: 'Conservés sur cet appareil.',
  soundTitle: 'Son',
  soundOn: 'Son activé',
  volumes: { general: 'Volume général', effects: 'Effets', ambience: 'Ambiance' },
  keysTitle: 'Touches',
  keysNote:
    'Choisissez une case, puis appuyez sur une touche. Retour arrière la vide, Échap annule. Une touche déjà prise est échangée. Échap met toujours en pause ; Entrée et Tab sont réservées aux menus.',
  keyActions: {
    up: 'Haut',
    left: 'Gauche',
    down: 'Bas',
    right: 'Droite',
    attack: 'Attaque',
    special: 'Spéciale',
    dash: 'Dash',
    pause: 'Pause',
  },
  keyNames: {
    Space: 'Espace',
    ShiftLeft: 'Maj gauche',
    ShiftRight: 'Maj droite',
    ControlLeft: 'Ctrl gauche',
    ControlRight: 'Ctrl droite',
    AltLeft: 'Alt gauche',
    AltRight: 'Alt droite',
    CapsLock: 'Verr. maj',
  },
  keySlot: (action, slot, key) => `${action}, touche ${slot} : ${key}`,
  noKey: 'aucune',
  pressKey: 'Appuyez…',
  resetKeys: 'Rétablir les touches',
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
  bosses: {
    garm: { name: 'Garm', title: 'Garm, le chien de Helheim' },
    modgud: { name: 'Módgud', title: 'Módgud, la gardienne du pont' },
    nidhogg: { name: 'Nídhögg', title: 'Nídhögg, le rongeur de cadavres' },
    hrym: { name: 'Hrym', title: 'Hrym, le géant à la barre de Naglfar' },
    hraesvelg: { name: 'Hræsvelg', title: "Hræsvelg, l'aigle qui fait les vents" },
    'garm-unbound': { name: 'Garm déchaîné', title: 'Garm, libre de sa chaîne' },
    'modgud-doubled': { name: 'Módgud dédoublée', title: 'Módgud et son reflet' },
    'nidhogg-gorged': { name: 'Nídhögg repu', title: 'Nídhögg, repu de cadavres' },
    'hrym-rimed': { name: 'Hrym givré', title: 'Hrym, pris dans le givre' },
    hel: { name: 'Hel', title: 'Hel, la maîtresse des morts' },
  },
  stretches: [
    'Les portes de Helheim',
    'Gjallarbrú, le pont sur Gjöll',
    'Náströnd, le rivage des cadavres',
    "Naglfar, le navire d'ongles",
    'Les falaises du vent',
    'Gnipahellir, la grotte de Garm',
    'La Forêt de Fer',
    "Les racines d'Yggdrasil",
    'La mer gelée',
    'Éljúdnir, la halle de Hel',
  ],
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
  refuge: 'Le refuge',
  refugeNote: "Sous une racine d'Yggdrasil, là où Hel ne regarde pas.",
  enterRefuge: 'Entrer au refuge',
  backToHearth: 'Revenir près du feu',
  prepare: 'Préparer une run',
  places: {
    keeper: {
      title: 'La gardienne',
      hint: 'Des dons pour tous vos héros',
      note: 'Contre des cendres, une force acquise pour toujours, que chaque héros à venir recevra.',
    },
    smith: {
      title: 'Le forgeron',
      hint: 'Armes, effets, objets et confort',
      note: 'De quoi rencontrer davantage lors de vos prochaines runs.',
    },
    ratatoskr: {
      title: 'Ratatoskr',
      hint: 'Nouvelles et rumeurs',
      note: "Ce que l'écureuil raconte de vous, de la racine à la cime.",
    },
    profile: {
      title: 'Profil',
      hint: 'Le sauvegarder ou le reprendre',
      note: 'Votre progression ne vit que sur cet appareil\u00a0: gardez-en une copie.',
    },
  },
  voices: {
    keeper: 'La gardienne des cendres',
    smith: 'Le forgeron',
    ratatoskr: 'Ratatoskr',
    hel: 'Hel',
    berserker: 'Ulf',
    scout: 'Svala',
    hunter: 'Torleif',
    volva: 'Yrsa',
  },
  heroes: {
    berserker: 'Ulf, de la flotte du jarl. Il doit un aveu à sa mère.',
    scout: 'Svala, messagère. Il lui reste un message à livrer.',
    hunter: 'Torleif, de Skarnes. Il a promis à sa fille de rentrer ce soir.',
    volva: 'Yrsa, qui a menti une fois. Elle veut dire la vraie prophétie.',
  },
  hasNews: 'À vous dire',
  nextLine: 'Suite',
  endTalk: 'Fermer',
  skipTalk: 'Passer',
  lineOf: (line, lines) => `${line}/${lines}`,
  highestFloor: 'Étage le plus haut',
  deaths: 'Morts',
  surrenders: 'Abandons',
  timesBeaten: (boss) => `Victoires contre ${boss}`,
  runsAs: (hero) => `Évasions tentées par ${hero}`,
  ashesHeld: (amount) => `Cendres : ${amount}`,
  ashesEarned: 'Cendres gagnées',
  ashPrice: (price) => `Prix : ${price} cendres`,
  steps: (held, most) => `${held}/${most}`,
  owned: 'Acquis',
  gifts: {
    health: { name: 'Sang des anciens', text: '+5 PV maximum à chaque palier.' },
    strength: { name: 'Don de force', text: '+1 en force au départ.' },
    speed: { name: 'Don de vitesse', text: '+1 en vitesse au départ.' },
    dexterity: { name: 'Don de dextérité', text: '+1 en dextérité au départ.' },
    magic: { name: 'Don de magie', text: '+1 en magie au départ.' },
    dash: { name: 'Second élan', text: '+1 dash en réserve.' },
    revival: { name: 'Dernière braise', text: 'Une fois par run, vous vous relevez de la mort.' },
  },
  comfortsTitle: 'Confort',
  comforts: {
    hacksilver: { name: 'Bourse garnie', text: "+15 d'argent haché au départ, à chaque palier." },
    redraws: { name: 'Marchand patient', text: "Un renouvellement gratuit de l'étal à chaque halte, par palier." },
  },
  unlockKinds: { weapon: 'Armes', effect: "Effets d'équipement", item: "Objets d'étage" },
  foundOn: (slots) => `À trouver sur : ${slots}.`,
  usedBy: (classes) => `Pour : ${classes}.`,
  freeRedraws: (left) =>
    left > 1 ? `Encore ${left} renouvellements gratuits à cette halte.` : 'Encore un renouvellement gratuit à cette halte.',
  gateTitle: 'Porte',
  gateFloor: (floor) => `Étage ${floor}`,
  gateFirst: 'Du tout début, les mains presque vides.',
  gateGives: (points, hacksilver) =>
    `Avant d'entrer, vous placerez ${points} points et dépenserez ${hacksilver} d'argent haché de plus dans un étal élargi. Les étages sautés ne donnent pas de cendres.`,
  gatePlace: (floor) => `porte de l'étage ${floor}`,
  gateHalt: 'Devant la porte',
  gateNote: (floor) => `Équipez-vous avant l'étage ${floor}`,
  troubles: {
    'set-aside': {
      title: "Votre profil n'a pas pu être lu",
      note: "Il n'est pas effacé : il a été mis de côté sur cet appareil, et vous repartez d'un profil neuf. Si vous en avez une copie, vous pouvez la reprendre.",
    },
    unsaved: {
      title: "Votre profil n'a pas pu être enregistré",
      note: 'Vos derniers changements seront perdus en fermant la page. Libérez de la place sur cet appareil, ou gardez une copie du profil.',
    },
    outdated: {
      title: 'Une version plus récente du jeu est ouverte ailleurs',
      note: "Votre profil a changé de format : ce qui est gagné ici n'est plus enregistré. Chargez la nouvelle version pour le retrouver.",
    },
  },
  exportTitle: 'Garder une copie',
  exportNote: "Un fichier avec vos cendres, vos dons, vos déblocages et vos portes ouvertes. La run en cours n'en fait pas partie.",
  exportProfile: 'Exporter le profil',
  importTitle: 'Reprendre une copie',
  importNote: 'Depuis un fichier exporté, sur cet appareil ou sur un autre.',
  chooseFile: 'Choisir un fichier',
  fileHolds: (ashes) => `Ce profil contient ${ashes} cendres`,
  importProfile: 'Importer ce profil',
  importAsk: 'Remplacer votre profil ?',
  importWarning: (ashes) =>
    `Le profil actuel (${ashes} cendres, ses dons et ses déblocages) sera perdu. Exportez-le d'abord si vous y tenez.`,
  imported: 'Profil importé',
  importProblems: {
    unreadable: "Ce fichier n'est pas un profil de Helheim break, ou il est abîmé. Votre profil n'a pas changé.",
    newer: "Ce profil vient d'une version plus récente du jeu. Rechargez la page pour la mettre à jour, puis réessayez.",
  },
  install: "Installer le jeu sur l'écran d'accueil",
  installWhy: "Il se lance en plein écran, se joue sans réseau, et votre progression risque moins d'être effacée par le navigateur.",
  installMenu: "Ouvrez le menu de partage du navigateur, puis « Sur l'écran d'accueil ».",
  installNow: 'Installer',
  installLater: 'Ne plus proposer',
  newVersion: 'Une nouvelle version du jeu est prête.',
  newVersionLoad: 'Charger',
  newVersionLater: 'Plus tard',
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
    spear: { name: 'Spear', text: 'The longest of blades, straight ahead. Its third thrust interrupts even brutes.' },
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
    'shield-bearer': 'A shield bearer finished you off.',
    'venom-rusher': 'A venomous rusher finished you off.',
    bomber: 'A bomber finished you off.',
    'gale-shooter': 'A gale shooter finished you off.',
    summoner: 'A summoner finished you off.',
    'iron-brute': 'An iron brute finished you off.',
    wraith: 'A wraith finished you off.',
    'frost-rusher': 'A frost rusher finished you off.',
    'hall-brute': 'An executioner of Hel finished you off.',
    garm: 'Garm finished you off.',
    modgud: 'Módgud finished you off.',
    nidhogg: 'Nídhögg finished you off.',
    hrym: 'Hrym finished you off.',
    hraesvelg: 'Hræsvelg finished you off.',
    'garm-unbound': 'Garm, free of his chain, finished you off.',
    'modgud-doubled': 'Módgud and her double finished you off.',
    'nidhogg-gorged': 'Nídhögg, gorged, finished you off.',
    'hrym-rimed': 'Hrym, clad in rime, finished you off.',
    hel: 'Hel kept you by her side.',
  },
  again: 'Play again',
  title: 'Helheim break',
  tagline: 'A hundred floors, ten wardens, a single life to flee Helheim.',
  keys: ({ move, attack, special, dash }) =>
    [
      move && `${move}: move`,
      `Click${attack && ` or ${attack}`}: attack`,
      `Right click${special && ` or ${special}`}: special`,
      dash && `${dash}: dash`,
      'Escape: pause',
    ]
      .filter(Boolean)
      .join(' · '),
  settings: 'Settings',
  settingsNote: 'Kept on this device.',
  soundTitle: 'Sound',
  soundOn: 'Sound on',
  volumes: { general: 'Main volume', effects: 'Effects', ambience: 'Ambience' },
  keysTitle: 'Keys',
  keysNote:
    'Choose a slot, then press a key. Backspace empties it, Escape cancels. A key already in use is swapped. Escape always pauses; Enter and Tab are kept for the menus.',
  keyActions: {
    up: 'Up',
    left: 'Left',
    down: 'Down',
    right: 'Right',
    attack: 'Attack',
    special: 'Special',
    dash: 'Dash',
    pause: 'Pause',
  },
  keyNames: {
    Space: 'Space',
    ShiftLeft: 'Left shift',
    ShiftRight: 'Right shift',
    ControlLeft: 'Left ctrl',
    ControlRight: 'Right ctrl',
    AltLeft: 'Left alt',
    AltRight: 'Right alt',
    CapsLock: 'Caps lock',
  },
  keySlot: (action, slot, key) => `${action}, key ${slot}: ${key}`,
  noKey: 'none',
  pressKey: 'Press…',
  resetKeys: 'Reset the keys',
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
  bosses: {
    garm: { name: 'Garm', title: 'Garm, hound of Helheim' },
    modgud: { name: 'Módgud', title: 'Módgud, keeper of the bridge' },
    nidhogg: { name: 'Nídhögg', title: 'Nídhögg, gnawer of corpses' },
    hrym: { name: 'Hrym', title: 'Hrym, the giant at the helm of Naglfar' },
    hraesvelg: { name: 'Hræsvelg', title: 'Hræsvelg, the eagle who makes the winds' },
    'garm-unbound': { name: 'Garm unbound', title: 'Garm, free of his chain' },
    'modgud-doubled': { name: 'Módgud doubled', title: 'Módgud and her double' },
    'nidhogg-gorged': { name: 'Nídhögg gorged', title: 'Nídhögg, gorged on corpses' },
    'hrym-rimed': { name: 'Hrym rimed', title: 'Hrym, clad in rime' },
    hel: { name: 'Hel', title: 'Hel, lady of the dead' },
  },
  stretches: [
    'The gates of Helheim',
    'Gjallarbrú, the bridge over Gjöll',
    'Náströnd, the shore of corpses',
    'Naglfar, the ship of nails',
    'The crags of the wind',
    'Gnipahellir, the cave of Garm',
    'The Iron Wood',
    'The roots of Yggdrasil',
    'The frozen sea',
    'Éljúdnir, the hall of Hel',
  ],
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
  refuge: 'The refuge',
  refugeNote: 'Under a root of Yggdrasil, where Hel does not look.',
  enterRefuge: 'Enter the refuge',
  backToHearth: 'Back to the fire',
  prepare: 'Prepare a run',
  places: {
    keeper: {
      title: 'The keeper',
      hint: 'Gifts for all your heroes',
      note: 'For ashes, a strength won for good, which every later hero receives.',
    },
    smith: {
      title: 'The smith',
      hint: 'Weapons, effects, items and comfort',
      note: 'More to come across in your next runs.',
    },
    ratatoskr: {
      title: 'Ratatoskr',
      hint: 'News and rumours',
      note: 'What the squirrel tells of you, from root to crown.',
    },
    profile: {
      title: 'Profile',
      hint: 'Save it or bring it back',
      note: 'Your progress only lives on this device: keep a copy of it.',
    },
  },
  voices: {
    keeper: 'The keeper of the ashes',
    smith: 'The smith',
    ratatoskr: 'Ratatoskr',
    hel: 'Hel',
    berserker: 'Ulf',
    scout: 'Svala',
    hunter: 'Torleif',
    volva: 'Yrsa',
  },
  heroes: {
    berserker: "Ulf, of the jarl's fleet. He owes his mother a confession.",
    scout: 'Svala, a messenger. She has one message left to deliver.',
    hunter: 'Torleif, from Skarnes. He promised his daughter to be back tonight.',
    volva: 'Yrsa, who lied once. She wants to speak the true prophecy.',
  },
  hasNews: 'Wants to talk',
  nextLine: 'Next',
  endTalk: 'Close',
  skipTalk: 'Skip',
  lineOf: (line, lines) => `${line}/${lines}`,
  highestFloor: 'Highest floor',
  deaths: 'Deaths',
  surrenders: 'Runs given up',
  timesBeaten: (boss) => `Wins against ${boss}`,
  runsAs: (hero) => `Escapes tried by ${hero}`,
  ashesHeld: (amount) => `Ashes: ${amount}`,
  ashesEarned: 'Ashes earned',
  ashPrice: (price) => `Price: ${price} ashes`,
  steps: (held, most) => `${held}/${most}`,
  owned: 'Owned',
  gifts: {
    health: { name: 'Blood of the elders', text: '+5 maximum HP with each step.' },
    strength: { name: 'Gift of strength', text: '+1 strength at the start.' },
    speed: { name: 'Gift of speed', text: '+1 speed at the start.' },
    dexterity: { name: 'Gift of dexterity', text: '+1 dexterity at the start.' },
    magic: { name: 'Gift of magic', text: '+1 magic at the start.' },
    dash: { name: 'Second dash', text: '+1 dash in store.' },
    revival: { name: 'Last ember', text: 'Once per run, you rise from death.' },
  },
  comfortsTitle: 'Comfort',
  comforts: {
    hacksilver: { name: 'Heavier purse', text: '+15 hacksilver at the start with each step.' },
    redraws: { name: 'Patient merchant', text: 'With each step, one more free renewal of the stall at each halt.' },
  },
  unlockKinds: { weapon: 'Weapons', effect: 'Effects of equipment', item: 'Floor items' },
  foundOn: (slots) => `Found on: ${slots}.`,
  usedBy: (classes) => `For: ${classes}.`,
  freeRedraws: (left) => (left > 1 ? `${left} free renewals left at this halt.` : 'One free renewal left at this halt.'),
  gateTitle: 'Gate',
  gateFloor: (floor) => `Floor ${floor}`,
  gateFirst: 'From the very start, with hardly anything.',
  gateGives: (points, hacksilver) =>
    `Before you enter, you will place ${points} points and spend ${hacksilver} more hacksilver at a wider stall. The floors skipped give no ashes.`,
  gatePlace: (floor) => `gate of floor ${floor}`,
  gateHalt: 'Before the gate',
  gateNote: (floor) => `Get ready for floor ${floor}`,
  troubles: {
    'set-aside': {
      title: 'Your profile could not be read',
      note: 'It is not erased: it was set aside on this device, and you start from a new one. If you have a copy, you can bring it back.',
    },
    unsaved: {
      title: 'Your profile could not be saved',
      note: 'Your last changes will be lost once the page is closed. Make room on this device, or keep a copy of the profile.',
    },
    outdated: {
      title: 'A later version of the game is open elsewhere',
      note: 'Your profile has a new format: what is won here is no longer saved. Load the new version to get it back.',
    },
  },
  exportTitle: 'Keep a copy',
  exportNote: 'A file with your ashes, gifts, unlocks and open gates. The current run is not part of it.',
  exportProfile: 'Export the profile',
  importTitle: 'Bring back a copy',
  importNote: 'From an exported file, on this device or another one.',
  chooseFile: 'Choose a file',
  fileHolds: (ashes) => `This profile holds ${ashes} ashes`,
  importProfile: 'Import this profile',
  importAsk: 'Replace your profile?',
  importWarning: (ashes) => `The current one (${ashes} ashes, its gifts and unlocks) will be lost. Export it first if you care for it.`,
  imported: 'Profile imported',
  importProblems: {
    unreadable: 'This file is not a profile of Helheim break, or it is damaged. Your profile has not changed.',
    newer: 'This profile comes from a newer version of the game. Reload the page to update it, then try again.',
  },
  install: 'Install the game on the home screen',
  installWhy: 'It starts full screen, plays offline, and the browser is less likely to erase your progress.',
  installMenu: 'Open the share menu of the browser, then “Add to Home Screen”.',
  installNow: 'Install',
  installLater: 'Do not ask again',
  newVersion: 'A new version of the game is ready.',
  newVersionLoad: 'Load it',
  newVersionLater: 'Later',
}

export const T: Texts = navigator.language.toLowerCase().startsWith('fr') ? fr : en
