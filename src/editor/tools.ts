export const TOOLS = {
  select: { label: 'Select', key: 'v', icon: '↖' },
  floor: { label: 'Floor', key: 'f', icon: '▦' },
  pit: { label: 'Pit', key: 'p', icon: '🕳️' },
  block: { label: 'Block', key: 'b', icon: '⬛' },
  prop: { label: 'Prop', key: 'm', icon: '📦' },
  chest: { label: 'Chest', key: 'c', icon: '🧰' },
  door: { label: 'Door', key: 'd', icon: '🚪' },
  spawn: { label: 'Spawn', key: 's', icon: '👹' },
  entry: { label: 'Entry', key: 'e', icon: '🧍' },
} as const

export type Tool = keyof typeof TOOLS

// Drawn by dragging from a corner to the other; the others are placed with a click.
export const isDragged = (tool: Tool) => tool === 'floor' || tool === 'pit' || tool === 'block'
