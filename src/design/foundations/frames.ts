export const FRAMES = ['plain', 'double', 'knot', 'chamfer', 'fan', 'key', 'notch', 'hexagon', 'gem'] as const

export type FrameName = (typeof FRAMES)[number]
export type FrameSize = 's' | 'm' | 'l'

interface Corners {
  // Top left and bottom right.
  main: string
  // Top right and bottom left.
  other: string
}

const both = (path: string): Corners => ({ main: path, other: path })

// What each corner adds to the straight outline: drawn once, for the top left on a 40 × 40 grid, then mirrored.
export const CORNERS: Record<Exclude<FrameName, 'plain' | 'notch' | 'hexagon' | 'gem'>, Corners> = {
  double: both('M0 0L7 7'),
  knot: both('M0 36C18 36 24 20 16 10Q11 5 5 5Q5 11 10 16C20 24 36 18 36 0M0 24C14 24 24 14 24 0'),
  chamfer: { main: 'M0 18L18 0M-6 40V15L15 -6H40', other: '' },
  fan: both('M0 36L36 0M6 22V6H22ZM14 14L18 18'),
  key: { main: 'M7 40V7H40', other: 'M7 40V30H14V22H7V7H22V14H30V7H40' },
}
