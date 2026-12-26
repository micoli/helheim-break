import { useState } from 'react'
import { areaFrom, ROOM_AREA } from '../shared/room/generate.ts'

interface Props {
  onGenerate: (seed: number) => void
}

const SIZES = ['any', 'small', 'medium', 'large'] as const
type Size = (typeof SIZES)[number]

const sizeFrom = (seed: number): Size => {
  const share = (areaFrom(seed) - ROOM_AREA.least) / (ROOM_AREA.most - ROOM_AREA.least)
  return share < 1 / 3 ? 'small' : share < 2 / 3 ? 'medium' : 'large'
}

const newSeed = (size: Size): number => {
  const seed = Math.floor(Math.random() * 1_000_000)
  return size === 'any' || sizeFrom(seed) === size ? seed : newSeed(size)
}

export const GenerateFields = ({ onGenerate }: Props) => {
  const [wanted, setWanted] = useState<Size>('any')
  const [seed, setSeed] = useState(() => newSeed('any'))
  const generateNext = () => {
    const next = newSeed(wanted)
    setSeed(next)
    onGenerate(next)
  }
  return (
    <section>
      <h3>Generate</h3>
      <label>
        Seed
        <input type="number" value={seed} onChange={(event) => setSeed(Math.trunc(Number(event.target.value)))} />
      </label>
      <button onClick={() => onGenerate(seed)}>From this seed</button>
      <label>
        Size
        <select value={wanted} onChange={(event) => setWanted(event.target.value as Size)}>
          {SIZES.map((each) => (
            <option key={each}>{each}</option>
          ))}
        </select>
      </label>
      <button onClick={generateNext}>🎲 Another</button>
    </section>
  )
}
