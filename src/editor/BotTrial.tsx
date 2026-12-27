import { useEffect, useState } from 'react'
import { type Trial, tryRoom } from '../playtest/trial.ts'
import { LOADOUTS, nameOf } from '../playtest/typical.ts'
import { compileRoom } from '../shared/room/compile.ts'
import type { RoomJson } from '../shared/room/schema.ts'

// One for each class and weapon.
const FIGHTS = LOADOUTS.length

export const BotTrial = ({ json, floor, sound }: { json: RoomJson; floor: number; sound: boolean }) => {
  const [outcomes, setOutcomes] = useState<Trial[]>([])
  useEffect(() => setOutcomes([]), [json, floor])
  return (
    <section>
      <h3>Simulated player</h3>
      <button disabled={!sound} onClick={() => setOutcomes(tryRoom(compileRoom(json), floor, FIGHTS))}>
        Fight {FIGHTS} times on floor {floor}
      </button>
      <ul className="outcomes">
        {outcomes.map(({ won, seconds, health, ...loadout }, i) => (
          <li key={i}>
            {won ? '✅ won' : '❌ lost'} by the {nameOf(loadout)} in {seconds} s, {health} HP left
          </li>
        ))}
      </ul>
    </section>
  )
}
