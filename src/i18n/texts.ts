import type { UpgradeId } from '../shared/world/upgrades.ts'

interface Texts {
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
  paused: string
  won: string
  lost: string
  abandoned: string
  trialWon: string
  again: string
  title: string
  tagline: string
  keys: string
  sound: string
  mute: string
  place: (floor: number, room: number, rooms: number) => string
  bossPlace: (floor: number) => string
  boss: string
  wave: (wave: number, waves: number) => string
  doors: string
  attack: string
  special: string
  dash: string
  pause: string
  time: string
  kills: string
  reached: string
  noDraft: string
  upgrades: Record<UpgradeId, { name: string; effect: string }>
}

const fr: Texts = {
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
  paused: 'Pause',
  won: 'Victoire',
  lost: 'Vous êtes mort',
  abandoned: 'Run abandonnée',
  trialWon: 'Salle terminée',
  again: 'Rejouer',
  title: 'Helheim break',
  tagline: 'Dix étages, un jarl, une seule vie pour fuir Helheim.',
  keys: 'WASD (ZQSD) ou flèches : bouger · Clic ou J : attaque · Clic droit ou K : spéciale · Espace : dash · Échap : pause',
  sound: 'Activer le son',
  mute: 'Couper le son',
  place: (floor, room, rooms) => `Étage ${floor} · ${room}/${rooms}`,
  bossPlace: (floor) => `Étage ${floor} · Boss`,
  boss: 'Le Jarl déchu',
  wave: (wave, waves) => `Vague ${wave}/${waves}`,
  doors: 'Prenez une porte',
  attack: 'Attaque',
  special: 'Spéciale',
  dash: 'Dash',
  pause: 'Pause',
  time: 'Temps',
  kills: 'Ennemis vaincus',
  reached: 'Atteint',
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
  paused: 'Paused',
  won: 'Victory',
  lost: 'You died',
  abandoned: 'Run given up',
  trialWon: 'Room cleared',
  again: 'Play again',
  title: 'Helheim break',
  tagline: 'Ten floors, one jarl, a single life to flee Helheim.',
  keys: 'WASD or arrows: move · Click or J: attack · Right click or K: special · Space: dash · Escape: pause',
  sound: 'Turn the sound on',
  mute: 'Turn the sound off',
  place: (floor, room, rooms) => `Floor ${floor} · ${room}/${rooms}`,
  bossPlace: (floor) => `Floor ${floor} · Boss`,
  boss: 'The Fallen Jarl',
  wave: (wave, waves) => `Wave ${wave}/${waves}`,
  doors: 'Take a door',
  attack: 'Attack',
  special: 'Special',
  dash: 'Dash',
  pause: 'Pause',
  time: 'Time',
  kills: 'Enemies beaten',
  reached: 'Reached',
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
