import type { Enemy } from './state.ts'

export const enter = (enemy: Enemy, state: Enemy['state']): void => {
  enemy.state = state
  enemy.age = 0
}

export const isHittable = ({ state }: Enemy): boolean => state !== 'appearing' && state !== 'raging'
