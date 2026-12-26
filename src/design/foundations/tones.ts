import type { IconName } from './icons.ts'

export type Tone = 'info' | 'success' | 'warning' | 'error'

export const TONE_ICONS: Record<Tone, IconName> = { info: 'info', success: 'check', warning: 'warning', error: 'skull' }
