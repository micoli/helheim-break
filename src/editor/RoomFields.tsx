import { GROUNDS, type RoomJson, TIERS } from '../shared/room/schema.ts'

interface Props {
  json: RoomJson
  onChange: (json: RoomJson) => void
}

export const RoomFields = ({ json, onChange }: Props) => (
  <section>
    <h3>Room</h3>
    <label>
      Name
      <input
        value={json.id}
        onChange={(event) => onChange({ ...json, id: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
      />
    </label>
    <label>
      Tier
      <select value={json.tier} onChange={(event) => onChange({ ...json, tier: event.target.value as RoomJson['tier'] })}>
        {TIERS.map((tier) => (
          <option key={tier}>{tier}</option>
        ))}
      </select>
    </label>
    <label>
      Ground
      <select value={json.ground} onChange={(event) => onChange({ ...json, ground: event.target.value as RoomJson['ground'] })}>
        {GROUNDS.map((ground) => (
          <option key={ground}>{ground}</option>
        ))}
      </select>
    </label>
    <p className="hint">{json.edited ? 'Edited by hand: never overwritten.' : `Generated from seed ${json.seed}.`}</p>
  </section>
)
