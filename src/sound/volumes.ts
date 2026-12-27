import { z } from 'zod'
import { loadSetting, type SettingStore, saveSetting } from '../game/settingStore.ts'

export const CHANNELS = ['general', 'effects', 'ambience'] as const
export type Channel = (typeof CHANNELS)[number]

const STORED = 'helheim-break.volumes'

// In percent.
const volumesSchema = z.record(z.enum(CHANNELS), z.number().min(0).max(100))
export type Volumes = z.infer<typeof volumesSchema>

export const FULL_VOLUMES: Volumes = { general: 100, effects: 100, ambience: 100 }

// Squared, since the ear hears half the strength as much more than half as loud.
export const gainOf = (volume: number): number => (volume / 100) ** 2

export const loadVolumes = (open?: () => SettingStore): Volumes => loadSetting(STORED, volumesSchema, FULL_VOLUMES, open)

export const saveVolumes = (volumes: Volumes, open?: () => SettingStore): void => saveSetting(STORED, volumes, open)
