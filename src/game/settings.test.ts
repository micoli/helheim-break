import { describe, expect, it } from 'vitest'
import { FULL_VOLUMES, gainOf, loadVolumes, saveVolumes } from '../sound/volumes.ts'
import { actionOf, DEFAULT_KEYS, isBindable, loadKeys, saveKeys, withKey } from './keys.ts'

const storeOf = (text: string | null = null) => {
  const store = {
    getItem: () => text,
    setItem: (_: string, value: string) => void (text = value),
  }
  return () => store
}
const refuse = () => {
  throw new Error('Refused')
}

describe('the keys', () => {
  it('replace the one of a slot, and are named as they are typed', () => {
    const keys = withKey(DEFAULT_KEYS, 'attack', 0, 'KeyQ', 'a')
    expect(actionOf(keys, 'KeyQ')).toBe('attack')
    expect(actionOf(keys, 'KeyJ')).toBeNull()
    expect(keys.labels).toEqual({ KeyQ: 'A' })
  })

  it('trade places when already in use, so that none serves twice', () => {
    const keys = withKey(DEFAULT_KEYS, 'attack', 0, 'Space', ' ')
    expect(keys.codes.attack).toEqual(['Space', null, null])
    expect(keys.codes.dash).toEqual(['KeyJ', 'ShiftLeft', 'KeyL'])
    expect(keys.labels).toEqual({})
    expect(withKey(DEFAULT_KEYS, 'dash', 0, 'Space')).toEqual(DEFAULT_KEYS)
  })

  it('can be emptied without touching the other empty slots', () => {
    const { codes } = withKey(DEFAULT_KEYS, 'dash', 2, null)
    expect(codes).toEqual({ ...DEFAULT_KEYS.codes, dash: ['Space', 'ShiftLeft', null] })
  })

  it('leave those of the menus alone', () => {
    expect(['Escape', 'Enter', 'Tab', ''].some(isBindable)).toBe(false)
    expect(isBindable('KeyA')).toBe(true)
  })

  it('are read back, or the default ones when they cannot be', () => {
    const open = storeOf()
    expect(loadKeys(open)).toEqual(DEFAULT_KEYS)
    const keys = withKey(DEFAULT_KEYS, 'pause', 1, 'KeyO', 'o')
    saveKeys(keys, open)
    expect(loadKeys(open)).toEqual(keys)
    for (const text of ['{', '{}', JSON.stringify({ ...keys, codes: { up: [] } })]) expect(loadKeys(storeOf(text))).toEqual(DEFAULT_KEYS)
    expect(loadKeys(refuse)).toEqual(DEFAULT_KEYS)
    expect(() => saveKeys(keys, refuse)).not.toThrow()
  })
})

describe('the volumes', () => {
  it('are read back, or full when they cannot be', () => {
    const open = storeOf()
    expect(loadVolumes(open)).toEqual(FULL_VOLUMES)
    saveVolumes({ ...FULL_VOLUMES, ambience: 30 }, open)
    expect(loadVolumes(open)).toEqual({ ...FULL_VOLUMES, ambience: 30 })
    expect(loadVolumes(storeOf(JSON.stringify({ ...FULL_VOLUMES, general: 400 })))).toEqual(FULL_VOLUMES)
  })

  it('go from silence to full strength', () => {
    expect([0, 50, 100].map(gainOf)).toEqual([0, 0.25, 1])
  })
})
