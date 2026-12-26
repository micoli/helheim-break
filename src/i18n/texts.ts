import type { DoorOffer } from '../shared/world/run.ts'
import type { UpgradeId } from '../shared/world/upgrades.ts'

interface Texts {
  start: string
  resume: string
  resumeRun: (room: number) => string
  restart: string
  quit: string
  paused: string
  won: string
  lost: string
  trialWon: string
  again: string
  title: string
  tagline: string
  keys: string
  turn: string
  sound: string
  mute: string
  room: (depth: number, total: number) => string
  bossRoom: string
  boss: string
  wave: (wave: number, waves: number) => string
  choose: string
  doors: string
  attack: string
  special: string
  dash: string
  pause: string
  time: string
  kills: string
  reached: string
  noDraft: string
  offers: Record<DoorOffer, string>
  upgrades: Record<UpgradeId, { name: string; effect: string }>
}

const fr: Texts = {
  start: 'Nouvelle run',
  resume: 'Reprendre',
  resumeRun: (room) => `Reprendre (salle ${room})`,
  restart: 'Recommencer',
  quit: 'Quitter',
  paused: 'Pause',
  won: 'Victoire',
  lost: 'Vous êtes mort',
  trialWon: 'Salle terminée',
  again: 'Rejouer',
  title: 'Rogue Lite',
  tagline: 'Cinq salles, un boss, une seule vie.',
  keys: 'WASD (ZQSD) ou flèches : bouger · Clic ou J : attaque · Clic droit ou K : spéciale · Espace : dash · Échap : pause',
  turn: 'Tournez votre téléphone',
  sound: 'Activer le son',
  mute: 'Couper le son',
  room: (depth, total) => `Salle ${depth}/${total}`,
  bossRoom: 'Boss',
  boss: 'Le Commandant',
  wave: (wave, waves) => `Vague ${wave}/${waves}`,
  choose: 'Choisissez une amélioration',
  doors: 'Prenez une porte',
  attack: 'Attaque',
  special: 'Spéciale',
  dash: 'Dash',
  pause: 'Pause',
  time: 'Temps',
  kills: 'Ennemis vaincus',
  reached: 'Salle atteinte',
  noDraft: "Aucune salle à essayer : lancez l'essai depuis l'éditeur.",
  offers: { attack: 'Attaque', special: 'Spéciale', dash: 'Dash', health: 'Santé', heal: 'Soin', boss: 'Boss' },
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
  resumeRun: (room) => `Resume (room ${room})`,
  restart: 'Start over',
  quit: 'Quit',
  paused: 'Paused',
  won: 'Victory',
  lost: 'You died',
  trialWon: 'Room cleared',
  again: 'Play again',
  title: 'Rogue Lite',
  tagline: 'Five rooms, one boss, a single life.',
  keys: 'WASD or arrows: move · Click or J: attack · Right click or K: special · Space: dash · Escape: pause',
  turn: 'Turn your phone sideways',
  sound: 'Turn the sound on',
  mute: 'Turn the sound off',
  room: (depth, total) => `Room ${depth}/${total}`,
  bossRoom: 'Boss',
  boss: 'The Commander',
  wave: (wave, waves) => `Wave ${wave}/${waves}`,
  choose: 'Choose an upgrade',
  doors: 'Take a door',
  attack: 'Attack',
  special: 'Special',
  dash: 'Dash',
  pause: 'Pause',
  time: 'Time',
  kills: 'Enemies beaten',
  reached: 'Room reached',
  noDraft: 'No room to try: start the trial from the editor.',
  offers: { attack: 'Attack', special: 'Special', dash: 'Dash', health: 'Health', heal: 'Heal', boss: 'Boss' },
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
