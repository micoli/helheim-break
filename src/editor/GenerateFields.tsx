import { useState } from 'react'
import type { Tier } from '../shared/room/schema.ts'

type FightTier = Exclude<Tier, 'boss'>

interface Props {
  tier: Tier
  onGenerate: (tier: FightTier, seed: number) => void
}

const newSeed = () => Math.floor(Math.random() * 1_000_000)

export const GenerateFields = ({ tier, onGenerate }: Props) => {
  const [seed, setSeed] = useState(newSeed)
  const [wanted, setWanted] = useState<FightTier>(tier === 'boss' ? '3' : tier)
  const generateNext = () => {
    const next = newSeed()
    setSeed(next)
    onGenerate(wanted, next)
  }
  return (
    <section>
      <h3>Generate</h3>
      <label>
        Tier
        <select value={wanted} onChange={(event) => setWanted(event.target.value as FightTier)}>
          {['1', '2', '3'].map((each) => (
            <option key={each}>{each}</option>
          ))}
        </select>
      </label>
      <label>
        Seed
        <input type="number" value={seed} onChange={(event) => setSeed(Math.trunc(Number(event.target.value)))} />
      </label>
      <button onClick={() => onGenerate(wanted, seed)}>From this seed</button> <button onClick={generateNext}>🎲 Another</button>
    </section>
  )
}
