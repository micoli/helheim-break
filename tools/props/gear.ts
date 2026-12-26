import { box, type Color, cyl, oval, spread } from './kit.ts'

// Hats are drawn above 1.42, and everything else on the trunk.
export const cap = (color: Color, peak: Color = 'black') => [
  cyl(0, 0, 1.6, 0.15, 0.06, color, 10, 0.18),
  cyl(0, 0, 1.66, 0.18, 0.04, color, 10),
  box(0, -0.18, 1.6, 0.22, 0.12, 0.025, peak),
]
export const helmet = (color: Color) => [
  oval(0, 0, 1.55, 0.175, 0.19, 0.03, color, 0.92, 12),
  oval(0, 0, 1.58, 0.158, 0.17, 0.08, color, 0.92, 12),
  oval(0, 0, 1.66, 0.145, 0.156, 0.055, color, 0.5, 12),
]
export const pouches = (color: Color) => [
  ...spread([-0.13, 0.13], (x) => box(x, -0.15, 0.84, 0.13, 0.07, 0.14, color)),
  box(0, 0.19, 0.88, 0.3, 0.13, 0.32, color),
]
export const mask = (color: Color) => oval(0, -0.005, 1.35, 0.1, 0.108, 0.115, color, 1.22)
export const plateCarrier = (color: Color, pouch: Color) => [
  box(0, 0, 0.98, 0.42, 0.34, 0.3, color),
  box(0, -0.155, 1.24, 0.26, 0.05, 0.12, color),
  box(0, 0.15, 1.24, 0.28, 0.05, 0.12, color),
  ...spread([-0.13, 0, 0.13], (x) => box(x, -0.19, 0.98, 0.1, 0.06, 0.15, pouch)),
  box(0.12, -0.18, 1.2, 0.06, 0.04, 0.12, 'black'),
]
