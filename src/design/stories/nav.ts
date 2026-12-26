import type { MainMenuItem, NavItem } from '../index.ts'

export const NAV: NavItem[] = [
  { id: 'run', label: 'Run', href: '#run', icon: 'axe' },
  { id: 'upgrades', label: 'Butin', href: '#upgrades', icon: 'gem' },
  { id: 'enemies', label: 'Ennemis', href: '#enemies', icon: 'skull' },
  { id: 'settings', label: 'Réglages', href: '#settings', icon: 'gear' },
]

export const MAIN_MENU: MainMenuItem[] = [
  { id: 'resume', label: 'Reprendre' },
  { id: 'start', label: 'Nouvelle run' },
  { id: 'settings', label: 'Réglages' },
  { id: 'credits', label: 'Crédits' },
]
