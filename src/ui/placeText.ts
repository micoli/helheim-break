import { T } from '../i18n/texts.ts'
import { bossOn } from '../shared/world/bosses.ts'
import { isAtGate, isLastRoom, ROOMS_PER_FLOOR, type Run } from '../shared/world/run.ts'

export const placeText = (floor: number, room: number, isBossRoom: boolean): string =>
  isBossRoom ? T.bossPlace(floor, T.bosses[bossOn(floor)].name) : T.place(floor, room, ROOMS_PER_FLOOR)

export const placeOfRun = (run: Run): string => {
  if (isAtGate(run)) return T.gatePlace(run.floor + 1)
  return run.halt ? T.haltPlace(run.floor) : placeText(run.floor, run.rooms.length, isLastRoom(run))
}
