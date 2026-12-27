import type { BossName } from '../shared/world/bosses.ts'
import type { MoveName } from '../shared/world/rules.ts'

// How a move is shown by a clip of the model.
export interface Gesture {
  clip: string
  // The share of the clip at which the blow lands: what comes before fills the warning.
  hit: number
  // Another clip, shown from its start once the blow lands.
  after?: string
}

export type Gestures = Partial<Record<MoveName, Gesture>>

const strike = (clip: string, hit = 0.56): Gesture => ({ clip, hit })
const shoot = (clip: string): Gesture => ({ clip, hit: 0.6 })

// By model. A charge without a gesture is run leaning forwards.
export const GESTURES = {
  oathbreaker: { slash: strike('stumbling-cut') },
  deckhand: { slash: strike('hook-and-cut') },
  plucked: { slash: strike('peck') },
  whelp: { slash: strike('snap') },
  wolfskin: { slash: strike('maul') },
  'hall-servant': { slash: strike('cleaver-chops') },

  'bridge-watcher': { shot: shoot('aimed-shot') },
  drowned: { shot: shoot('sodden-shot') },
  'cave-watcher': { shot: shoot('crouched-shot') },
  'wood-stalker': { shot: shoot('ambush-shot') },
  'root-seer': { shot: shoot('rooted-shot') },
  'ice-watcher': { shot: shoot('kneeling-shot') },
  'hall-guard': { shot: shoot('volley') },

  bloated: {},
  oarsman: {},
  'crag-breaker': {},
  barkskin: {},
  'rime-brute': {},

  'shield-bearer': { bash: strike('shield-bash') },
  'venom-rusher': { 'venom-claw': strike('double-claw') },
  bomber: { bomb: strike('throw') },
  'gale-shooter': { 'gale-shot': shoot('backstep-shot') },
  summoner: { curse: strike('skull-curse'), raise: strike('summon') },
  'iron-brute': { hammer: strike('hammer-fall') },
  wraith: { blink: strike('teleport', 0.5) },
  'frost-rusher': { slash: strike('ice-thrust'), slide: strike('slide', 0.5) },
  'hall-brute': { cleave: strike('cleave') },

  modgud: {
    thrust: strike('spear-thrust'),
    lunge: strike('spear-thrust'),
    sweep: strike('spear-sweep'),
    toll: strike('toll', 0.53),
    muster: strike('guard', 0.5),
  },
  nidhogg: {
    jaws: strike('bite', 0.58),
    dive: { clip: 'dive', hit: 1, after: 'emerge' },
    spit: strike('venom-spit', 0.45),
    'tail-sweep': strike('tail-sweep', 0.6),
  },
  hrym: {
    smash: strike('tiller-smash'),
    anchor: strike('anchor-throw'),
    haul: strike('haul-in', 0.45),
    storm: strike('steer-the-storm', 0.6),
  },
  hraesvelg: {
    gust: strike('gust', 0.5),
    'talon-dive': strike('talon-dive', 0.65),
    feathers: strike('feather-rain', 0.52),
    screech: strike('screech', 0.42),
  },
  'modgud-doubled': {
    thrust: strike('twin-thrust', 0.4),
    'twin-lunge': strike('twin-thrust', 0.4),
    'echoing-sweep': strike('echoing-sweep', 0.46),
    'ghost-step': strike('ghost-step', 0.5),
    split: strike('split-in-two', 0.5),
    toll: strike('split-in-two', 0.5),
  },
  'nidhogg-gorged': {
    jaws: strike('gulping-bites', 0.3),
    dive: { clip: 'dive', hit: 1, after: 'emerge' },
    'tail-sweep': strike('belly-crash'),
    'belly-crash': strike('belly-crash'),
    'venom-rain': strike('venom-rain', 0.45),
  },
  'hrym-rimed': {
    'frost-wave': strike('frost-wave'),
    'anchor-whirl': strike('anchor-whirl', 0.6),
    haul: strike('anchor-whirl', 0.6),
    'ice-stomp': strike('ice-stomp', 0.5),
    'ice-rain': strike('shatter-armour', 0.5),
  },
  hel: {
    'famine-cut': strike('famine-cut'),
    'raise-dead': strike('raise-the-dead', 0.62),
    'drain-life': strike('drain-life', 0.55),
    'grave-rain': strike('queen-of-the-dead', 0.45),
    banish: strike('banish', 0.5),
  },
} satisfies Record<string, Gestures>

export type PuppetName = keyof typeof GESTURES

// What bosses do as they lose their temper.
export const RAGES: Partial<Record<BossName, string>> = {
  modgud: 'guard',
  nidhogg: 'venom-spit',
  hrym: 'tiller-smash',
  hraesvelg: 'screech',
  'modgud-doubled': 'split-in-two',
  'nidhogg-gorged': 'venom-rain',
  'hrym-rimed': 'shatter-armour',
  hel: 'queen-of-the-dead',
}
