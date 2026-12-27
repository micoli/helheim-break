import { ball, box, cyl, oval, shift, spread, tube } from '../kit.ts'
import { limb } from '../organic.ts'

// Only seen in menus, on their own.
export const armour = () => [
  oval(0, 0, 0, 0.19, 0.14, 0.12, 'wood_dark', 0.92, 12),
  ...spread([-0.14, -0.05, 0.05, 0.14], (x) => box(x, -0.115, -0.1, 0.085, 0.03, 0.14, 'wood', [0.95, 1])),
  oval(0, 0, 0.1, 0.178, 0.133, 0.05, 'black', 1, 12),
  box(0, -0.135, 0.095, 0.07, 0.03, 0.06, 'gold'),
  oval(0, 0, 0.15, 0.175, 0.13, 0.2, 'steel', 1.2, 12),
  oval(0, 0, 0.35, 0.21, 0.156, 0.08, 'steel', 1, 12),
  oval(0, 0, 0.43, 0.21, 0.156, 0.05, 'iron', 0.6, 12),
  ...spread([0.19, 0.27], (z) => oval(0, 0, z, 0.19 + z * 0.06, 0.143 + z * 0.05, 0.018, 'iron', 1, 12)),
  box(0, -0.158, 0.16, 0.03, 0.03, 0.25, 'gold', [1.4, 1]),
  oval(0, 0, 0.45, 0.14, 0.12, 0.05, 'khaki', 0.85, 10),
  oval(0, 0, 0.495, 0.1, 0.085, 0.008, 'black', 1, 10),
  ...spread([-1, 1], (side) => [
    ball(side * 0.235, 0, 0.38, 0.105, 'steel', 8),
    oval(side * 0.25, 0, 0.27, 0.085, 0.09, 0.08, 'iron', 1.1, 8),
    ball(side * 0.25, -0.1, 0.38, 0.02, 'gold', 6),
  ]),
]

const boot = () => [
  box(0, -0.055, 0, 0.125, 0.33, 0.03, 'black'),
  box(0, 0.02, 0.03, 0.115, 0.17, 0.12, 'wood_dark', [0.95, 0.85]),
  box(0, -0.13, 0.03, 0.115, 0.16, 0.085, 'wood_dark', [0.85, 0.6]),
  oval(0, 0.025, 0.13, 0.058, 0.068, 0.22, 'wood', 1.25, 8),
  ...spread([0.17, 0.25], (z) => oval(0, 0.025, z, 0.071, 0.081, 0.025, 'wood_dark', 1.02, 8)),
  ...spread([0.17, 0.25], (z) => box(0, -0.06, z, 0.03, 0.02, 0.028, 'gold')),
  oval(0, 0.025, 0.34, 0.088, 0.098, 0.065, 'cream', 1.08, 9),
]
export const boots = () => [...shift(boot(), -0.1, 0.05), ...shift(boot(), 0.1, -0.05)]

export const amulet = () => [
  ...spread([-1, 1], (side) => limb([[side * 0.03, 0, 0.2, 0.012], [side * 0.14, 0.01, 0.27, 0.012], [side * 0.15, 0.03, 0.35, 0.012], [0, 0.05, 0.42, 0.012]], 'wood_dark', 5)), // biome-ignore format: stations
  cyl(0, 0, 0.17, 0.03, 0.05, 'gold', 8),
  tube(0, 0, 0.04, 0.14, 0.04, 'gold', 'Y', 12),
  tube(0, -0.01, 0.04, 0.11, 0.045, 'navy', 'Y', 12),
  ball(0, -0.025, 0.04, 0.055, 'screen', 8),
  ...spread([0, 1, 2, 3], (i) => {
    const angle = (i * Math.PI) / 2 + Math.PI / 4
    return ball(Math.cos(angle) * 0.125, -0.02, 0.04 + Math.sin(angle) * 0.125, 0.018, 'copper', 6)
  }),
]
