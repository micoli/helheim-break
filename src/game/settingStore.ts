import type { ZodType } from 'zod'

export type SettingStore = Pick<Storage, 'getItem' | 'setItem'>

// Reading `localStorage` may already throw, where cookies are refused.
const device = (): SettingStore => localStorage

export const loadSetting = <T>(key: string, schema: ZodType<T>, fallback: T, open = device): T => {
  try {
    return schema.parse(JSON.parse(open().getItem(key) ?? 'null'))
  } catch {
    return fallback
  }
}

// Private browsing may refuse to store anything: the setting is then forgotten.
export const saveSetting = <T>(key: string, value: T, open = device): void => {
  try {
    open().setItem(key, JSON.stringify(value))
  } catch {}
}
