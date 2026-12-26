import { ENEMY_KINDS, type RoomJson, type WaveJson } from '../shared/room/schema.ts'

interface Props {
  json: RoomJson
  onChange: (json: RoomJson) => void
}

export const WaveFields = ({ json, onChange }: Props) => {
  const { waves } = json
  const change = (index: number, wave: WaveJson) => onChange({ ...json, waves: waves.map((each, i) => (i === index ? wave : each)) })
  const count = (index: number, kind: keyof WaveJson, value: number) => {
    const { [kind]: _, ...others } = waves[index]!
    change(index, value > 0 ? { ...others, [kind]: Math.min(20, Math.trunc(value)) } : others)
  }
  return (
    <section>
      <h3>Waves</h3>
      <table>
        <thead>
          <tr>
            <th />
            {ENEMY_KINDS.map((kind) => (
              <th key={kind}>{kind}</th>
            ))}
            <th />
          </tr>
        </thead>
        <tbody>
          {waves.map((wave, i) => (
            <tr key={i}>
              <th>{i + 1}</th>
              {ENEMY_KINDS.map((kind) => (
                <td key={kind}>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    aria-label={`${kind} in wave ${i + 1}`}
                    value={wave[kind] ?? 0}
                    onChange={(event) => count(i, kind, Number(event.target.value))}
                  />
                </td>
              ))}
              <td>
                <button
                  disabled={waves.length === 1}
                  aria-label={`Remove wave ${i + 1}`}
                  onClick={() => onChange({ ...json, waves: waves.filter((_, at) => at !== i) })}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={() => onChange({ ...json, waves: [...waves, { rusher: 4 }] })}>+ Wave</button>
    </section>
  )
}
