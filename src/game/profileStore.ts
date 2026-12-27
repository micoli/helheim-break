import type { Profile } from '../shared/world/profile.ts'
import { readProfile } from './profileFile.ts'

const KEY = 'helheim-break.profile'
const ASIDE = `${KEY}.aside`

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

// Reading `localStorage` may already throw, where cookies are refused.
const device = (): Store => localStorage

const freeKey = (store: Store, turn = 1): string =>
  store.getItem(`${ASIDE}.${turn}`) === null ? `${ASIDE}.${turn}` : freeKey(store, turn + 1)

export interface Loaded {
  // Null when there is none, or none that can be read.
  profile: Profile | null
  isSetAside: boolean
}

// One that cannot be read is kept under another name, for a later version or a curious player.
export const loadProfile = (open = device): Loaded => {
  try {
    const store = open()
    const text = store.getItem(KEY)
    if (text === null) return { profile: null, isSetAside: false }
    const reading = readProfile(text)
    if ('profile' in reading) return { profile: reading.profile, isSetAside: false }
    store.setItem(freeKey(store), text)
    store.removeItem(KEY)
    return { profile: null, isSetAside: true }
  } catch {
    return { profile: null, isSetAside: false }
  }
}

// Private browsing may refuse to store anything: the profile then lasts as long as the page.
export const saveProfile = (profile: Profile, open = device): boolean => {
  try {
    open().setItem(KEY, JSON.stringify(profile))
    return true
  } catch {
    return false
  }
}

const isNewerStored = (open: () => Store): boolean => {
  try {
    const reading = readProfile(open().getItem(KEY) ?? '')
    return 'problem' in reading && reading.problem === 'newer'
  } catch {
    return false
  }
}

export type Trouble = 'set-aside' | 'unsaved' | 'outdated'

export interface Held {
  profile: Profile
  trouble: Trouble | null
}

// Starts from what is stored, which another tab may have changed, unless the last change could not be stored.
export const changeProfile = ({ profile, trouble }: Held, edit: (profile: Profile) => Profile, open = device): Held => {
  // Another tab runs a later version of the game: what it stored is not to be touched.
  if (isNewerStored(open)) return { profile: edit(profile), trouble: 'outdated' }
  const next = edit(trouble === 'unsaved' ? profile : (loadProfile(open).profile ?? profile))
  if (!saveProfile(next, open)) return { profile: next, trouble: 'unsaved' }
  return { profile: next, trouble: trouble === 'set-aside' ? trouble : null }
}

// So that the browser does not make room by erasing it. Some ask the player, hence only once there is something to lose.
export const askPersistence = async (): Promise<void> => {
  try {
    if (await navigator.storage.persisted()) return
    await navigator.storage.persist()
  } catch {}
}
