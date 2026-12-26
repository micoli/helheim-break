export const CLASS_NAMES = ['berserker', 'scout', 'hunter', 'volva'] as const
export type ClassName = (typeof CLASS_NAMES)[number]

export const PLAYABLE_CLASS: ClassName = 'berserker'
