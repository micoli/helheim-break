import { Quaternion, type Vector3 } from 'three'

export interface Track {
  // The whole model when absent.
  bone?: string
  path: 'rotation' | 'translation'
  values: number[]
}

export interface Clip {
  name: string
  times: number[]
  tracks: Track[]
}

// The bones of a model at one moment, as the game sees them: Y up, the front on +Z.
export interface Frame {
  turns: Record<string, Quaternion>
  places?: Record<string, Vector3>
  root: { place: Vector3; turn: Quaternion }
}

const RATE = 15
const STILL = 1e-4

const isStill = (values: number[], size: number, rest: readonly number[]) =>
  values.every((value, i) => Math.abs(value - rest[i % size]!) < STILL)

export const clipOf = (name: string, seconds: number, frameAt: (progress: number) => Frame): Clip => {
  const count = Math.max(2, Math.round(seconds * RATE) + 1)
  const shares = Array.from({ length: count }, (_, i) => i / (count - 1))
  const frames = shares.map(frameAt)
  const turnsOf = (pick: (frame: Frame) => Quaternion) => {
    let last = new Quaternion()
    return frames.flatMap((frame) => {
      const turn = pick(frame).clone().normalize()
      // Two opposite quaternions are the same turn, but not on the way from one to the other.
      if (turn.dot(last) < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w)
      last = turn
      return turn.toArray()
    })
  }
  const placesOf = (pick: (frame: Frame) => Vector3) => frames.flatMap((frame) => pick(frame).toArray())
  const { turns, places = {} } = frames[0]!
  const tracks: Track[] = [
    { path: 'translation', values: placesOf(({ root }) => root.place) },
    { path: 'rotation', values: turnsOf(({ root }) => root.turn) },
    ...Object.keys(turns).map((bone): Track => ({ bone, path: 'rotation', values: turnsOf((frame) => frame.turns[bone]!) })),
    ...Object.keys(places).map((bone): Track => ({ bone, path: 'translation', values: placesOf((frame) => frame.places![bone]!) })),
  ]
  return {
    name,
    times: shares.map((share) => share * seconds),
    tracks: tracks.filter(
      ({ bone, path, values }) =>
        (bone && path === 'translation') || !isStill(values, path === 'rotation' ? 4 : 3, path === 'rotation' ? [0, 0, 0, 1] : [0, 0, 0]),
    ),
  }
}

export const smooth = (t: number) => t * t * (3 - 2 * t)

// The two keys around a moment, and how far it is from one to the other.
export const between = <T>(keys: readonly (readonly [at: number, value: T])[], progress: number): [from: T, to: T, share: number] => {
  const after = keys.findIndex(([at]) => at >= progress)
  if (after <= 0) {
    const [, value] = after === 0 ? keys[0]! : keys[keys.length - 1]!
    return [value, value, 0]
  }
  const [start, from] = keys[after - 1]!
  const [end, to] = keys[after]!
  return [from, to, smooth((progress - start) / (end - start))]
}
