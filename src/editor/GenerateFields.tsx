import { useState } from 'react'
import { ROOM_SIZES, type RoomSize } from '../shared/room/generate.ts'

interface Props {
  onGenerate: (size: RoomSize, seed: number) => void
}

const newSeed = () => Math.floor(Math.random() * 1_000_000)

export const GenerateFields = ({ onGenerate }: Props) => {
  const [seed, setSeed] = useState(newSeed)
  const [wanted, setWanted] = useState<RoomSize>('1')
  const generateNext = () => {
    const next = newSeed()
    setSeed(next)
    onGenerate(wanted, next)
  }
  return (
    <section>
      <h3>Generate</h3>
      <label>
        Size
        <select value={wanted} onChange={(event) => setWanted(event.target.value as RoomSize)}>
          {ROOM_SIZES.map((each) => (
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
