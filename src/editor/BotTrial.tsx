import { useEffect, useState } from 'react'
import type { Outcome } from '../playtest/bot.ts'
import { tryRoom } from '../playtest/trial.ts'
import { compileRoom } from '../shared/room/compile.ts'
import type { RoomJson } from '../shared/room/schema.ts'

const FIGHTS = 5

export const BotTrial = ({ json, floor, sound }: { json: RoomJson; floor: number; sound: boolean }) => {
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  useEffect(() => setOutcomes([]), [json, floor])
  return (
    <section>
      <h3>Simulated player</h3>
      <button disabled={!sound} onClick={() => setOutcomes(tryRoom(compileRoom(json), floor, FIGHTS))}>
        Fight {FIGHTS} times on floor {floor}
      </button>
      <ul className="outcomes">
        {outcomes.map(({ won, seconds, health }, i) => (
          <li key={i}>
            {won ? '✅ won' : '❌ lost'} in {seconds} s, {health} HP left
          </li>
        ))}
      </ul>
    </section>
  )
}
