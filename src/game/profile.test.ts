import { describe, expect, it } from 'vitest'
import { NEW_PROFILE, type Profile } from '../shared/world/profile.ts'
import { fileOf, migrated, PROFILE_VERSION, readFile, readProfile } from './profileFile.ts'
import { changeProfile, loadProfile, saveProfile } from './profileStore.ts'

const RICH: Profile = {
  ...NEW_PROFILE,
  ashes: 321,
  gifts: { ...NEW_PROFILE.gifts, health: 2, dash: 1 },
  comforts: { hacksilver: 1, redraws: 2 },
  unlocks: ['spear', 'revival'],
  gate: 2,
  credited: { run: 7, floor: 4, ashes: 46 },
  facts: {
    runs: { berserker: 3, volva: 1 },
    deaths: 2,
    surrenders: 1,
    slainBy: { rusher: 1, garm: 1 },
    beaten: { garm: 1 },
    reached: 10,
    escaped: [],
    last: { class: 'volva', floor: 10, ending: 'lost', slainBy: 'garm' },
  },
  told: ['keeper-welcome', 'a dialogue removed since'],
}
const KEY = 'helheim-break.profile'

const storeOf = (entries: Record<string, string> = {}) => {
  const kept = new Map(Object.entries(entries))
  const store = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  }
  return { kept, open: () => store }
}

describe('a stored profile', () => {
  it('is read back as it was', () => {
    const { open } = storeOf()
    expect(loadProfile(open)).toEqual({ profile: null, isSetAside: false })
    saveProfile(RICH, open)
    expect(loadProfile(open)).toEqual({ profile: RICH, isSetAside: false })
  })

  it('is set aside rather than erased when it cannot be read', () => {
    const newer = JSON.stringify({ ...RICH, version: PROFILE_VERSION + 1 })
    for (const text of ['{', '[]', JSON.stringify({ ...RICH, ashes: -1 }), newer]) {
      const { kept, open } = storeOf({ [KEY]: text })
      expect(loadProfile(open)).toEqual({ profile: null, isSetAside: true })
      expect([...kept]).toEqual([[`${KEY}.aside.1`, text]])
      saveProfile(NEW_PROFILE, open)
      expect(kept.get(`${KEY}.aside.1`)).toBe(text)
    }
  })

  it('never takes the place of another one set aside', () => {
    const { kept, open } = storeOf({ [KEY]: 'second', [`${KEY}.aside.1`]: 'first' })
    loadProfile(open)
    expect([...kept.values()]).toEqual(['first', 'second'])
  })

  it('does without a storage that refuses everything', () => {
    const refuse = () => {
      throw new Error('Refused')
    }
    expect(loadProfile(refuse)).toEqual({ profile: null, isSetAside: false })
    expect(() => saveProfile(RICH, refuse)).not.toThrow()
  })
})

describe('a change of the profile', () => {
  const earn = (profile: Profile): Profile => ({ ...profile, ashes: profile.ashes + 10 })
  const held = { profile: NEW_PROFILE, trouble: null }

  it('starts from what another tab stored', () => {
    const { open } = storeOf({ [KEY]: JSON.stringify(RICH) })
    expect(changeProfile(held, earn, open)).toEqual({ profile: { ...RICH, ashes: 331 }, trouble: null })
    expect(loadProfile(open).profile?.ashes).toBe(331)
  })

  it('is not undone by the next one when it could not be stored', () => {
    const { kept, open } = storeOf({ [KEY]: JSON.stringify(RICH) })
    const full = () => ({
      ...open(),
      setItem: () => {
        throw new Error('Full')
      },
    })
    const first = changeProfile(held, earn, full)
    expect(first).toEqual({ profile: { ...RICH, ashes: 331 }, trouble: 'unsaved' })
    expect(changeProfile(first, earn, open)).toEqual({ profile: { ...RICH, ashes: 341 }, trouble: null })
    expect(JSON.parse(kept.get(KEY)!).ashes).toBe(341)
  })

  it('leaves alone what a later version stored', () => {
    const newer = JSON.stringify({ ...RICH, version: PROFILE_VERSION + 1 })
    const { kept, open } = storeOf({ [KEY]: newer })
    expect(changeProfile(held, earn, open)).toEqual({ profile: { ...NEW_PROFILE, ashes: 10 }, trouble: 'outdated' })
    expect([...kept]).toEqual([[KEY, newer]])
  })
})

describe('the migration of a profile', () => {
  const migrations = {
    1: ({ ash, ...rest }: Record<string, unknown>) => ({ ...rest, ashes: ash }),
    2: (old: Record<string, unknown>) => ({ ...old, gate: 1 }),
  }

  it('goes through every version up to the current one', () => {
    expect(migrated({ version: 1, ash: 5 }, migrations, 3)).toEqual({ version: 3, ashes: 5, gate: 1 })
    expect(migrated({ version: 3, ashes: 5 }, migrations, 3)).toEqual({ version: 3, ashes: 5 })
  })

  it('keeps all of a profile from before the story, and what can be told of its past', () => {
    const { facts, told, ...before } = RICH
    expect(readProfile(JSON.stringify({ ...before, version: 1 }))).toEqual({
      profile: { ...RICH, told: [], facts: { ...NEW_PROFILE.facts, beaten: { garm: 1 }, reached: 10 } },
    })
    const fresh = { ...before, version: 1, gate: 1, credited: null }
    expect(readProfile(JSON.stringify(fresh))).toEqual({ profile: { ...NEW_PROFILE, ...fresh, version: 2 } })
  })

  it('gives up when a version is unknown', () => {
    expect(migrated({ version: 0 }, migrations, 3)).toBeNull()
  })
})

describe('an exported profile', () => {
  it('is read back as it was', () => {
    expect(readFile(fileOf(RICH))).toEqual({ profile: RICH })
  })

  it('is told apart from any other file', () => {
    for (const text of ['', 'hello', '{}', 'null', JSON.stringify(RICH), JSON.stringify({ game: 'helheim-break' })])
      expect(readFile(text)).toEqual({ problem: 'unreadable' })
    const { profile } = JSON.parse(fileOf(RICH))
    expect(readFile(JSON.stringify({ game: 'helheim-break', profile: { ...profile, unlocks: ['spoon'] } }))).toEqual({
      problem: 'unreadable',
    })
    expect(readFile(JSON.stringify({ game: 'helheim-break', profile: { ...profile, version: 99 } }))).toEqual({ problem: 'newer' })
  })

  it('refuses more steps of a gift than there are, and twice the same unlock', () => {
    const wrong = [{ gifts: { ...RICH.gifts, health: 9 } }, { unlocks: ['spear', 'spear'] }, { gate: 11 }]
    for (const each of wrong) expect(readProfile(JSON.stringify({ ...RICH, ...each }))).toEqual({ problem: 'unreadable' })
  })
})
