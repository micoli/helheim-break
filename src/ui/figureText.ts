import { T } from '../i18n/texts.ts'
import type { Figure } from '../shared/world/attributes.ts'
import { specialOf } from '../shared/world/cast.ts'
import type { ClassName } from '../shared/world/classes.ts'
import { DASH } from '../shared/world/rules.ts'
import { WEAPONS, type WeaponName } from '../shared/world/weapons.ts'

const formatOf = (options: Intl.NumberFormatOptions) => {
  const { format } = new Intl.NumberFormat(T.locale, options)
  return (value: number): string => format(value)
}
export const percent = formatOf({ style: 'percent', maximumFractionDigits: 1 })
export const amount = formatOf({ maximumFractionDigits: 0 })
const points = formatOf({ maximumFractionDigits: 1 })
export const seconds = formatOf({ style: 'unit', unit: 'second', maximumFractionDigits: 2 })
export const metres = formatOf({ style: 'unit', unit: 'meter', maximumFractionDigits: 1 })

export const clock = (time: number): string => {
  const [hours, minutes, left] = [Math.floor(time / 3600), Math.floor(time / 60) % 60, time % 60]
  const twoDigits = (value: number) => String(value).padStart(2, '0')
  return hours ? `${hours}:${twoDigits(minutes)}:${twoDigits(left)}` : `${minutes}:${twoDigits(left)}`
}

const TEXTS: Record<Figure, (value: number, weapon: WeaponName, name: ClassName) => string> = {
  damage: (value, weapon) => points(value * WEAPONS[weapon].blows[0]!.damage),
  maxHealth: points,
  push: percent,
  haste: percent,
  speed: percent,
  dashRecharge: (value) => seconds(value * DASH.recharge),
  dashDamage: (value) => points(value * DASH.damage),
  critical: percent,
  criticalDamage: percent,
  special: (value, _, name) => points(value * specialOf({ class: name }).damage),
  radius: percent,
  recharge: (value, _, name) => seconds(value * specialOf({ class: name }).recharge),
}

export const figureText = (figure: Figure, value: number, weapon: WeaponName, name: ClassName): string => TEXTS[figure](value, weapon, name)
