import { z } from 'zod'
import { loadSetting, type SettingStore, saveSetting } from './settingStore.ts'

export const KEY_ACTIONS = ['up', 'left', 'down', 'right', 'attack', 'special', 'dash', 'pause'] as const
export type KeyAction = (typeof KEY_ACTIONS)[number]

export const KEY_SLOTS = 3

const STORED = 'helheim-break.keys'

const slotsSchema = z.array(z.string().min(1).nullable()).length(KEY_SLOTS)

const keysSchema = z.object({
  // Physical keys, so that the same ones serve every keyboard layout.
  codes: z.record(z.enum(KEY_ACTIONS), slotsSchema),
  // What the chosen keys type on the keyboard of the player.
  labels: z.record(z.string(), z.string()),
})
export type Keys = z.infer<typeof keysSchema>

export const DEFAULT_KEYS: Keys = {
  codes: {
    up: ['KeyW', 'ArrowUp', null],
    left: ['KeyA', 'ArrowLeft', null],
    down: ['KeyS', 'ArrowDown', null],
    right: ['KeyD', 'ArrowRight', null],
    attack: ['KeyJ', null, null],
    special: ['KeyK', 'KeyE', null],
    dash: ['Space', 'ShiftLeft', 'KeyL'],
    pause: ['KeyP', null, null],
  },
  labels: {},
}

// Escape always pauses, and the others are needed to use the menus.
const RESERVED = ['', 'Escape', 'Enter', 'NumpadEnter', 'Tab', 'Backspace', 'MetaLeft', 'MetaRight']

export const isBindable = (code: string): boolean => !RESERVED.includes(code)

export const actionOf = ({ codes }: Keys, code: string): KeyAction | null =>
  KEY_ACTIONS.find((action) => codes[action].includes(code)) ?? null

// A key already in use trades places with the one it replaces.
export const withKey = (keys: Keys, action: KeyAction, slot: number, code: string | null, typed = ''): Keys => {
  const replaced = keys.codes[action][slot] ?? null
  const codes = Object.fromEntries(
    KEY_ACTIONS.map((each) => [
      each,
      keys.codes[each].map((held, i) => {
        if (each === action && i === slot) return code
        return code !== null && held === code ? replaced : held
      }),
    ]),
  ) as Keys['codes']
  const isLetter = code !== null && typed.trim().length === 1
  return { codes, labels: isLetter ? { ...keys.labels, [code]: typed.toUpperCase() } : keys.labels }
}

export const loadKeys = (open?: () => SettingStore): Keys => loadSetting(STORED, keysSchema, DEFAULT_KEYS, open)

export const saveKeys = (keys: Keys, open?: () => SettingStore): void => saveSetting(STORED, keys, open)
