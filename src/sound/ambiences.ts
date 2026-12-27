// What is heard all along a stretch: a wind, and a low note under it.
export interface Ambience {
  // Of the band kept, in hertz.
  wind: { from: number; to: number; gain: number }
  // How often the wind comes and goes, in hertz.
  breath: number
  notes: readonly number[]
  wave: OscillatorType
  gain: number
}

// From the first stretch to the last.
export const AMBIENCES: readonly Ambience[] = [
  { wind: { from: 180, to: 420, gain: 0.05 }, breath: 0.09, notes: [55, 82.4], wave: 'sine', gain: 0.03 },
  // The river under the bridge.
  { wind: { from: 380, to: 620, gain: 0.07 }, breath: 0.21, notes: [65.4, 98], wave: 'sine', gain: 0.022 },
  // Slow waves, thick with venom.
  { wind: { from: 120, to: 520, gain: 0.075 }, breath: 0.13, notes: [49, 51.9], wave: 'triangle', gain: 0.03 },
  // The hull creaks.
  { wind: { from: 160, to: 760, gain: 0.075 }, breath: 0.17, notes: [41.2, 61.7], wave: 'triangle', gain: 0.035 },
  { wind: { from: 500, to: 1500, gain: 0.085 }, breath: 0.12, notes: [110, 164.8], wave: 'sine', gain: 0.012 },
  // The cave breathes.
  { wind: { from: 80, to: 240, gain: 0.12 }, breath: 0.28, notes: [36.7, 38.9], wave: 'sawtooth', gain: 0.014 },
  { wind: { from: 700, to: 1100, gain: 0.04 }, breath: 0.07, notes: [58.3, 87.3], wave: 'sawtooth', gain: 0.01 },
  { wind: { from: 240, to: 380, gain: 0.045 }, breath: 0.06, notes: [73.4, 110, 146.8], wave: 'sine', gain: 0.024 },
  { wind: { from: 1200, to: 2600, gain: 0.05 }, breath: 0.1, notes: [92.5, 185], wave: 'sine', gain: 0.014 },
  { wind: { from: 100, to: 200, gain: 0.06 }, breath: 0.05, notes: [43.7, 65.4, 77.8], wave: 'triangle', gain: 0.03 },
]
