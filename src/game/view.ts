import type { Point } from '../shared/geometry/polygon.ts'

export const YAW = Math.PI / 4
export const ELEVATION = (52 * Math.PI) / 180

const [SIN, COS] = [Math.sin(YAW), Math.cos(YAW)]

// Turns a direction of the screen, `up` away from the viewer, into one of the ground.
export const onGround = (right: number, up: number): Point => ({ x: COS * right - SIN * up, y: -SIN * right - COS * up })
