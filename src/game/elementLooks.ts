import type { IconName } from '../design/foundations/icons.ts'
import type { Element } from '../shared/world/elements.ts'

export const ELEMENT_LOOKS: Record<Element, { icon: IconName; color: string }> = {
  fire: { icon: 'flame', color: '#ff9d4a' },
  frost: { icon: 'frost', color: '#8fe3f0' },
  lightning: { icon: 'bolt', color: '#ffe45c' },
  blood: { icon: 'drop', color: '#ff7a7a' },
}
