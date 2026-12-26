import { T } from '../i18n/texts.ts'
import type { Figure } from '../shared/world/attributes.ts'
import { BLOWS, DASH, SPECIAL } from '../shared/world/rules.ts'

const formatOf = (options: Intl.NumberFormatOptions) => {
  const { format } = new Intl.NumberFormat(T.locale, options)
  return (value: number): string => format(value)
}
export const percent = formatOf({ style: 'percent', maximumFractionDigits: 1 })
export const amount = formatOf({ maximumFractionDigits: 0 })
const points = formatOf({ maximumFractionDigits: 1 })
const seconds = formatOf({ style: 'unit', unit: 'second', maximumFractionDigits: 2 })

const TEXTS: Record<Figure, (value: number) => string> = {
  damage: (value) => points(value * BLOWS[0]!.damage),
  maxHealth: points,
  push: percent,
  haste: percent,
  speed: percent,
  dashRecharge: (value) => seconds(value * DASH.recharge),
  dashDamage: (value) => points(value * DASH.damage),
  critical: percent,
  criticalDamage: percent,
  special: (value) => points(value * SPECIAL.damage),
  radius: percent,
  recharge: (value) => seconds(value * SPECIAL.recharge),
}

export const figureText = (figure: Figure, value: number): string => TEXTS[figure](value)
