export interface ContrastPair {
  text: string
  surface: string
  minimum: number
}

// WCAG AA: 4.5 for text, 3 for the outline of controls.
const TEXT = 4.5
const OUTLINE = 3

export const CONTRAST_PAIRS: ContrastPair[] = [
  { text: '--text', surface: '--surface-page', minimum: TEXT },
  { text: '--text', surface: '--surface-stone', minimum: TEXT },
  { text: '--text-soft', surface: '--surface-raised', minimum: TEXT },
  { text: '--text-muted', surface: '--surface-raised', minimum: TEXT },
  { text: '--text-muted', surface: '--surface-stone', minimum: TEXT },
  { text: '--text-accent', surface: '--surface-page', minimum: TEXT },
  { text: '--text-accent', surface: '--surface-stone', minimum: TEXT },
  { text: '--text-on-gold', surface: '--gold-500', minimum: TEXT },
  { text: '--text-on-parchment', surface: '--surface-parchment', minimum: TEXT },
  { text: '--text-on-parchment-accent', surface: '--surface-parchment', minimum: TEXT },
  { text: '--text', surface: '--blood-700', minimum: TEXT },
  { text: '--success', surface: '--surface-raised', minimum: TEXT },
  { text: '--warning', surface: '--surface-raised', minimum: TEXT },
  { text: '--error', surface: '--surface-raised', minimum: TEXT },
  { text: '--info', surface: '--surface-raised', minimum: TEXT },
  { text: '--line-strong', surface: '--surface-sunken', minimum: OUTLINE },
  { text: '--line-strong', surface: '--surface-raised', minimum: OUTLINE },
  { text: '--focus', surface: '--surface-page', minimum: OUTLINE },
]

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const share = Number.parseInt(hex.slice(at, at + 2), 16) / 255
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrastOf = (one: string, other: string) => {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}
