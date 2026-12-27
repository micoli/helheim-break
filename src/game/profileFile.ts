import type { Profile } from '../shared/world/profile.ts'
import { profileSchema } from './profileSchema.ts'

export const PROFILE_VERSION = 2

type Json = Record<string, unknown>
const isJson = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value)

// Each one brings a profile of the version it is filed under to the next one.
export type Migrations = Record<number, (old: Json) => Json>
const MIGRATIONS: Migrations = {
  // What can be told of the past from the gates and the last floor paid.
  1: (old) => {
    const bossesBeaten = Number(old.gate) - 1
    const lastFloor = isJson(old.credited) ? Number(old.credited.floor) : 0
    return {
      ...old,
      facts: {
        runs: {},
        deaths: 0,
        surrenders: 0,
        slainBy: {},
        beaten: bossesBeaten > 0 ? { garm: 1 } : {},
        reached: Math.max(bossesBeaten * 10, lastFloor),
        escaped: [],
        last: null,
      },
      told: [],
    }
  },
}

export type Problem = 'unreadable' | 'newer'
export type Reading = { profile: Profile } | { problem: Problem }

// Null when a step is missing.
export const migrated = (data: Json, migrations: Migrations, version: number): Json | null => {
  if (data.version === version) return data
  const migrate = migrations[Number(data.version)]
  return migrate ? migrated({ ...migrate(data), version: Number(data.version) + 1 }, migrations, version) : null
}

const profileFrom = (data: unknown): Reading => {
  if (!isJson(data) || typeof data.version !== 'number') return { problem: 'unreadable' }
  if (data.version > PROFILE_VERSION) return { problem: 'newer' }
  const { success, data: profile } = profileSchema.safeParse(migrated(data, MIGRATIONS, PROFILE_VERSION))
  return success ? { profile } : { problem: 'unreadable' }
}

const read = (text: string, pick: (data: unknown) => unknown): Reading => {
  try {
    return profileFrom(pick(JSON.parse(text)))
  } catch {
    return { problem: 'unreadable' }
  }
}

export const readProfile = (text: string): Reading => read(text, (data) => data)

const GAME = 'helheim-break'

export const FILE_NAME = 'helheim-break-profile.json'

export const fileOf = (profile: Profile): string => JSON.stringify({ game: GAME, profile }, null, 2)

export const readFile = (text: string): Reading => read(text, (data) => (isJson(data) && data.game === GAME ? data.profile : null))
