import type { CombinationName, Element } from '../shared/world/elements.ts'
import type { MoveName } from '../shared/world/rules.ts'
import type { SpecialName } from '../shared/world/specials.ts'
import type { GameEvent, HazardLook } from '../shared/world/state.ts'
import type { WeaponName } from '../shared/world/weapons.ts'
import { AMBIENCES } from './ambiences.ts'
import { type Channel, gainOf, loadVolumes, saveVolumes, type Volumes } from './volumes.ts'

const MUTED = 'helheim-break.muted'

interface Tone {
  wave: OscillatorType
  from: number
  to: number
  seconds: number
  gain: number
  delay?: number
}
interface Noise {
  // Of the band kept, in hertz.
  from: number
  to: number
  seconds: number
  gain: number
}
interface Recipe {
  tones?: Tone[]
  noise?: Noise
}

const RECIPES = {
  swing: { noise: { from: 900, to: 2600, seconds: 0.13, gain: 0.22 } },
  heavy: { noise: { from: 500, to: 1800, seconds: 0.2, gain: 0.32 } },
  sweep: {
    noise: { from: 260, to: 1100, seconds: 0.26, gain: 0.42 },
    tones: [{ wave: 'sine', from: 130, to: 85, seconds: 0.22, gain: 0.16 }],
  },
  cleave: {
    noise: { from: 700, to: 90, seconds: 0.3, gain: 0.55 },
    tones: [{ wave: 'sine', from: 110, to: 38, seconds: 0.3, gain: 0.4 }],
  },
  special: {
    noise: { from: 300, to: 2400, seconds: 0.35, gain: 0.35 },
    tones: [{ wave: 'sawtooth', from: 180, to: 520, seconds: 0.3, gain: 0.12 }],
  },
  stab: { noise: { from: 1600, to: 4200, seconds: 0.08, gain: 0.2 } },
  loose: {
    noise: { from: 3400, to: 1200, seconds: 0.12, gain: 0.18 },
    tones: [{ wave: 'triangle', from: 240, to: 130, seconds: 0.09, gain: 0.2 }],
  },
  chant: {
    tones: [{ wave: 'sine', from: 330, to: 620, seconds: 0.25, gain: 0.2 }],
    noise: { from: 700, to: 1500, seconds: 0.2, gain: 0.16 },
  },
  flash: {
    noise: { from: 600, to: 5200, seconds: 0.22, gain: 0.4 },
    tones: [{ wave: 'sine', from: 260, to: 1100, seconds: 0.18, gain: 0.16 }],
  },
  runes: {
    tones: [196, 294, 440].map((note, i) => ({
      wave: 'sine' as const,
      from: note,
      to: note * 1.02,
      seconds: 0.7,
      gain: 0.16,
      delay: i * 0.05,
    })),
  },
  pulse: { tones: [{ wave: 'sine', from: 150, to: 110, seconds: 0.18, gain: 0.12 }] },
  dash: { noise: { from: 2400, to: 500, seconds: 0.18, gain: 0.22 } },
  hit: {
    noise: { from: 1400, to: 300, seconds: 0.08, gain: 0.4 },
    tones: [{ wave: 'square', from: 190, to: 80, seconds: 0.09, gain: 0.14 }],
  },
  crush: {
    noise: { from: 900, to: 120, seconds: 0.16, gain: 0.5 },
    tones: [{ wave: 'square', from: 140, to: 45, seconds: 0.17, gain: 0.22 }],
  },
  critical: {
    noise: { from: 2600, to: 400, seconds: 0.14, gain: 0.5 },
    tones: [
      { wave: 'square', from: 150, to: 50, seconds: 0.16, gain: 0.2 },
      { wave: 'triangle', from: 1320, to: 880, seconds: 0.22, gain: 0.16 },
    ],
  },
  hurt: {
    noise: { from: 500, to: 100, seconds: 0.2, gain: 0.5 },
    tones: [{ wave: 'sawtooth', from: 260, to: 70, seconds: 0.25, gain: 0.25 }],
  },
  kill: {
    noise: { from: 1000, to: 90, seconds: 0.3, gain: 0.35 },
    tones: [{ wave: 'triangle', from: 330, to: 60, seconds: 0.3, gain: 0.25 }],
  },
  warning: { tones: [{ wave: 'triangle', from: 620, to: 840, seconds: 0.11, gain: 0.09 }] },
  shot: { noise: { from: 3000, to: 700, seconds: 0.1, gain: 0.22 } },
  boom: { noise: { from: 300, to: 50, seconds: 0.4, gain: 0.7 }, tones: [{ wave: 'sine', from: 95, to: 32, seconds: 0.45, gain: 0.5 }] },
  roar: { noise: { from: 220, to: 500, seconds: 0.9, gain: 0.5 }, tones: [{ wave: 'sawtooth', from: 75, to: 50, seconds: 1, gain: 0.4 }] },
  wave: {
    tones: [
      { wave: 'triangle', from: 196, to: 196, seconds: 0.2, gain: 0.16 },
      { wave: 'triangle', from: 262, to: 262, seconds: 0.35, gain: 0.16, delay: 0.13 },
    ],
  },
  cleared: {
    tones: [392, 494, 587, 784].map((note, i) => ({
      wave: 'triangle' as const,
      from: note,
      to: note,
      seconds: 0.35,
      gain: 0.17,
      delay: i * 0.09,
    })),
  },
  // Short and quiet, since they come often: what tells them apart is their timbre.
  fire: { noise: { from: 500, to: 1500, seconds: 0.2, gain: 0.2 } },
  frost: {
    tones: [
      { wave: 'sine', from: 1760, to: 1740, seconds: 0.16, gain: 0.07 },
      { wave: 'sine', from: 2350, to: 2330, seconds: 0.2, gain: 0.05, delay: 0.04 },
    ],
  },
  lightning: { tones: [{ wave: 'sawtooth', from: 1500, to: 240, seconds: 0.09, gain: 0.09 }] },
  blood: { tones: [{ wave: 'sine', from: 170, to: 95, seconds: 0.16, gain: 0.22 }] },
  shatter: {
    noise: { from: 5200, to: 2200, seconds: 0.3, gain: 0.45 },
    tones: [2093, 2637, 1568].map((note, i) => ({
      wave: 'triangle' as const,
      from: note,
      to: note * 0.8,
      seconds: 0.22,
      gain: 0.12,
      delay: i * 0.04,
    })),
  },
  wildfire: {
    noise: { from: 300, to: 3200, seconds: 0.45, gain: 0.5 },
    tones: [{ wave: 'sawtooth', from: 110, to: 420, seconds: 0.35, gain: 0.12 }],
  },
  thermal: {
    noise: { from: 4200, to: 160, seconds: 0.35, gain: 0.65 },
    tones: [{ wave: 'sine', from: 220, to: 40, seconds: 0.35, gain: 0.42 }],
  },
  boil: {
    noise: { from: 240, to: 700, seconds: 0.35, gain: 0.35 },
    tones: [120, 180, 150, 230].map((note, i) => ({
      wave: 'sine' as const,
      from: note,
      to: note * 1.9,
      seconds: 0.1,
      gain: 0.24,
      delay: i * 0.07,
    })),
  },
  hold: {
    tones: [
      { wave: 'triangle', from: 880, to: 220, seconds: 0.4, gain: 0.2 },
      { wave: 'sine', from: 90, to: 60, seconds: 0.4, gain: 0.35 },
    ],
  },
  drain: {
    tones: [
      { wave: 'sawtooth', from: 900, to: 180, seconds: 0.2, gain: 0.1 },
      { wave: 'sine', from: 392, to: 784, seconds: 0.35, gain: 0.2, delay: 0.14 },
    ],
  },
  absorbed: {
    noise: { from: 1800, to: 500, seconds: 0.12, gain: 0.35 },
    tones: [
      { wave: 'triangle', from: 520, to: 500, seconds: 0.3, gain: 0.2 },
      { wave: 'square', from: 175, to: 160, seconds: 0.12, gain: 0.12 },
    ],
  },
  blocked: {
    noise: { from: 2200, to: 700, seconds: 0.09, gain: 0.3 },
    tones: [{ wave: 'triangle', from: 410, to: 330, seconds: 0.18, gain: 0.18 }],
  },
  gust: { noise: { from: 300, to: 1900, seconds: 0.5, gain: 0.5 } },
  screech: {
    noise: { from: 3200, to: 1800, seconds: 0.5, gain: 0.3 },
    tones: [{ wave: 'sawtooth', from: 1250, to: 820, seconds: 0.5, gain: 0.1 }],
  },
  toll: {
    tones: [147, 220, 349].map((note) => ({ wave: 'sine' as const, from: note, to: note * 0.995, seconds: 1.1, gain: 0.2 })),
  },
  reward: {
    tones: [523, 659, 880].map((note, i) => ({
      wave: 'sine' as const,
      from: note,
      to: note * 1.01,
      seconds: 0.4,
      gain: 0.18,
      delay: i * 0.06,
    })),
  },
  door: { noise: { from: 150, to: 900, seconds: 0.4, gain: 0.3 } },
  won: {
    tones: [392, 523, 659, 784, 1047].map((note, i) => ({
      wave: 'triangle' as const,
      from: note,
      to: note,
      seconds: 0.6,
      gain: 0.18,
      delay: i * 0.14,
    })),
  },
  lost: {
    tones: [330, 277, 220, 147].map((note, i) => ({
      wave: 'triangle' as const,
      from: note,
      to: note * 0.97,
      seconds: 0.7,
      gain: 0.2,
      delay: i * 0.2,
    })),
  },
} satisfies Record<Element | CombinationName, Recipe> & Record<string, Recipe>

export type SoundName = keyof typeof RECIPES

const STRUCK: Partial<Record<MoveName, SoundName>> = {
  shot: 'shot',
  leap: 'boom',
  howl: 'roar',
  bash: 'blocked',
  bomb: 'boom',
  'gale-shot': 'gust',
  curse: 'chant',
  raise: 'runes',
  hammer: 'boom',
  cleave: 'cleave',
  blink: 'flash',
  slide: 'frost',
  sweep: 'sweep',
  'echoing-sweep': 'sweep',
  toll: 'toll',
  muster: 'toll',
  jaws: 'crush',
  dive: 'boom',
  spit: 'boil',
  'tail-sweep': 'sweep',
  smash: 'boom',
  anchor: 'crush',
  haul: 'sweep',
  storm: 'boom',
  gust: 'gust',
  feathers: 'gust',
  screech: 'screech',
  'talon-dive': 'boom',
  'fire-whirl': 'wildfire',
  embers: 'roar',
  'ghost-step': 'flash',
  split: 'shatter',
  'venom-rain': 'boil',
  'belly-crash': 'boom',
  'frost-wave': 'shatter',
  'anchor-whirl': 'sweep',
  'ice-stomp': 'shatter',
  'ice-rain': 'shatter',
  'famine-cut': 'cleave',
  'raise-dead': 'runes',
  'drain-life': 'drain',
  'grave-rain': 'roar',
  banish: 'flash',
}

const BURSTS: Record<HazardLook, SoundName> = { blow: 'crush', venom: 'boil', fire: 'fire', frost: 'frost', feather: 'stab' }

const SWINGS: Record<WeaponName, readonly SoundName[]> = {
  sword: ['swing', 'swing', 'heavy'],
  axe: ['sweep', 'cleave'],
  daggers: ['stab', 'stab', 'heavy'],
  bow: ['loose', 'loose', 'loose'],
  'rune-staff': ['sweep', 'sweep', 'chant'],
  spear: ['stab', 'stab', 'heavy'],
}

const CASTS: Record<SpecialName, SoundName> = { whirl: 'special', flash: 'flash', fan: 'loose', runes: 'runes' }

const soundOf = (event: GameEvent): SoundName | null => {
  switch (event.type) {
    case 'swing':
      return SWINGS[event.weapon][event.blow]!
    case 'special':
      return CASTS[event.kind]
    case 'marked':
      return event.element
    case 'combined':
      return event.kind
    // Told by the combination.
    case 'leapt':
      return null
    case 'enemy-hit':
      if (event.source === 'burn' || event.source === 'combination') return null
      if (event.critical) return 'critical'
      return event.strong ? 'crush' : 'hit'
    case 'enemy-died':
      return event.kind === 'boss' ? 'boom' : 'kill'
    case 'hero-hit':
    case 'hero-died':
      return 'hurt'
    case 'hero-revived':
      return 'reward'
    case 'struck':
      return STRUCK[event.move] ?? 'heavy'
    case 'burst':
      return BURSTS[event.look]
    case 'crashed':
      return 'boom'
    case 'enraged':
      return 'roar'
    default:
      return event.type
  }
}

// How long an ambience takes to come and to go, in seconds.
const FADE_IN = 2.5
const FADE_OUT = 0.6

const LOUDEST = 0.7

const readMuted = (): boolean => {
  try {
    return localStorage.getItem(MUTED) === 'yes'
  } catch {
    return false
  }
}

// Every sound is made on the spot from noise and simple waves.
export class Speaker {
  private context: AudioContext | null = null
  private channels: Record<Channel, GainNode> | null = null
  private hiss: AudioBuffer | null = null
  // The stretch to be heard around, and what makes it heard.
  private stretch: number | null = null
  private ambience: { level: GainNode; sources: AudioScheduledSourceNode[] } | null = null
  muted = readMuted()
  volumes = loadVolumes()

  // Browsers only let sound start from a gesture of the player.
  wake(): void {
    if (!this.context) {
      this.context = new AudioContext()
      const limiter = this.context.createDynamicsCompressor()
      const [general, effects, ambience] = [this.context.createGain(), this.context.createGain(), this.context.createGain()]
      general.connect(limiter).connect(this.context.destination)
      effects.connect(general)
      ambience.connect(general)
      this.channels = { general, effects, ambience }
      this.balance()
      this.hiss = this.context.createBuffer(1, this.context.sampleRate, this.context.sampleRate)
      const samples = this.hiss.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    }
    if (this.context.state !== 'running') void this.context.resume()
    if (!this.ambience) this.startAmbience()
  }

  // Heard until told otherwise, as soon as sound may start.
  surround(stretch: number | null): void {
    if (stretch === this.stretch) return
    this.stretch = stretch
    this.stopAmbience()
    this.startAmbience()
  }

  private startAmbience(): void {
    if (!this.context || this.stretch === null) return
    const { context } = this
    const { wind, breath, notes, wave, gain } = AMBIENCES[this.stretch - 1]!
    const level = context.createGain()
    level.gain.setValueAtTime(0.0001, context.currentTime)
    level.gain.exponentialRampToValueAtTime(1, context.currentTime + FADE_IN)
    level.connect(this.channels!.ambience)

    const air = context.createBufferSource()
    air.buffer = this.hiss
    air.loop = true
    const band = context.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 1.4
    band.frequency.value = (wind.from + wind.to) / 2
    const strength = context.createGain()
    strength.gain.value = wind.gain
    air.connect(band).connect(strength).connect(level)

    const tide = context.createOscillator()
    tide.frequency.value = breath
    const [sway, swell] = [context.createGain(), context.createGain()]
    sway.gain.value = (wind.to - wind.from) / 2
    swell.gain.value = wind.gain * 0.5
    tide.connect(sway).connect(band.frequency)
    tide.connect(swell).connect(strength.gain)

    const drones = notes.map((note) => {
      const drone = context.createOscillator()
      drone.type = wave
      drone.frequency.value = note
      const quiet = context.createGain()
      quiet.gain.value = gain
      drone.connect(quiet).connect(level)
      return drone
    })
    const sources = [air, tide, ...drones]
    for (const source of sources) source.start()
    this.ambience = { level, sources }
  }

  private stopAmbience(): void {
    if (!this.ambience || !this.context) return
    const { level, sources } = this.ambience
    const { currentTime } = this.context
    this.ambience = null
    level.gain.cancelScheduledValues(currentTime)
    level.gain.setTargetAtTime(0, currentTime, FADE_OUT / 4)
    for (const source of sources) source.stop(currentTime + FADE_OUT)
  }

  mute(muted: boolean): void {
    this.muted = muted
    this.balance()
    try {
      localStorage.setItem(MUTED, muted ? 'yes' : 'no')
    } catch {}
  }

  setVolumes(volumes: Volumes): void {
    this.volumes = volumes
    this.balance()
    saveVolumes(volumes)
  }

  private balance(): void {
    if (!this.channels) return
    const { general, effects, ambience } = this.volumes
    this.channels.general.gain.value = this.muted ? 0 : LOUDEST * gainOf(general)
    this.channels.effects.gain.value = gainOf(effects)
    this.channels.ambience.gain.value = gainOf(ambience)
  }

  // The same sound is heard once a step, however many enemies cause it.
  tell(events: readonly GameEvent[]): void {
    for (const name of new Set(events.map(soundOf))) if (name) this.play(name)
  }

  play(name: SoundName): void {
    if (!this.context || this.muted || this.context.state !== 'running') return
    const { tones = [], noise }: Recipe = RECIPES[name]
    // Never quite the same twice.
    const pitch = 0.94 + Math.random() * 0.12
    for (const tone of tones) this.playTone(tone, pitch)
    if (noise) this.playNoise(noise, pitch)
  }

  private fading(gain: number, start: number, seconds: number): GainNode {
    const node = this.context!.createGain()
    node.gain.setValueAtTime(0.0001, start)
    node.gain.exponentialRampToValueAtTime(gain, start + 0.008)
    node.gain.exponentialRampToValueAtTime(0.0001, start + seconds)
    node.connect(this.channels!.effects)
    return node
  }

  private playTone({ wave, from, to, seconds, gain, delay = 0 }: Tone, pitch: number): void {
    const start = this.context!.currentTime + delay
    const source = this.context!.createOscillator()
    source.type = wave
    source.frequency.setValueAtTime(from * pitch, start)
    source.frequency.exponentialRampToValueAtTime(to * pitch, start + seconds)
    source.connect(this.fading(gain, start, seconds))
    source.start(start)
    source.stop(start + seconds)
  }

  private playNoise({ from, to, seconds, gain }: Noise, pitch: number): void {
    const start = this.context!.currentTime
    const source = this.context!.createBufferSource()
    source.buffer = this.hiss
    const band = this.context!.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 0.8
    band.frequency.setValueAtTime(from * pitch, start)
    band.frequency.exponentialRampToValueAtTime(to * pitch, start + seconds)
    source.connect(band).connect(this.fading(gain, start, seconds))
    source.start(start, Math.random() * 0.5, seconds)
  }
}
