import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CONTRAST_PAIRS, contrastOf } from './contrast.ts'

const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8')
const tokens = new Map([...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name!, value!]))

const colorOf = (token: string): string => {
  const value = tokens.get(token)
  const alias = value?.match(/^var\((.+)\)$/)?.[1]
  if (alias) return colorOf(alias)
  if (!value?.match(/^#[0-9a-f]{6}$/)) throw new Error(`${token} is not a colour`)
  return value
}

describe('contrast', () => {
  it('goes from 1 to 21', () => {
    expect(contrastOf('#000000', '#000000')).toBe(1)
    expect(contrastOf('#ffffff', '#000000')).toBeCloseTo(21)
  })

  it.each(CONTRAST_PAIRS)('of $text on $surface is at least $minimum', ({ text, surface, minimum }) => {
    expect(contrastOf(colorOf(text), colorOf(surface))).toBeGreaterThanOrEqual(minimum)
  })
})
