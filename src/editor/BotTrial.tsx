import { useEffect, useState } from 'react'
import type { Outcome } from '../playtest/bot.ts'
import { tryRoom } from '../playtest/trial.ts'
import { compileRoom } from '../shared/room/compile.ts'
import type { RoomJson } from '../shared/room/schema.ts'

const FIGHTS = 5

export const BotTrial = ({ json, sound }: { json: RoomJson; sound: boolean }) => {
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  useEffect(() => setOutcomes([]), [json])
  return (
    <section>
      <h3>Simulated player</h3>
      <button disabled={!sound} onClick={() => setOutcomes(tryRoom(compileRoom(json), FIGHTS))}>
        Fight {FIGHTS} times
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
