import type { RoomJson } from '../shared/room/schema.ts'
import { FLOORS } from '../shared/world/fight.ts'

interface Props {
  json: RoomJson
  rooms: string[]
  dirty: boolean
  sound: boolean
  canUndo: boolean
  canRedo: boolean
  step: number
  floor: number
  onOpen: (id: string) => void
  onSave: () => void
  onUndo: () => void
  onRedo: () => void
  onStep: (step: number) => void
  onFloor: (floor: number) => void
  onTry: () => void
}

export const Toolbar = ({
  json,
  rooms,
  dirty,
  sound,
  canUndo,
  canRedo,
  step,
  floor,
  onOpen,
  onSave,
  onUndo,
  onRedo,
  onStep,
  onFloor,
  onTry,
}: Props) => (
  <header>
    <select value={rooms.includes(json.id) ? json.id : ''} aria-label="Room" onChange={(event) => onOpen(event.target.value)}>
      <option value="" disabled>
        {json.id} (new)
      </option>
      {rooms.map((id) => (
        <option key={id}>{id}</option>
      ))}
    </select>
    <button disabled={!dirty || !sound} title={sound ? '' : 'Fix the problems first'} onClick={onSave}>
      Save
    </button>
    <button disabled={!canUndo} onClick={onUndo}>
      Undo
    </button>
    <button disabled={!canRedo} onClick={onRedo}>
      Redo
    </button>
    <select value={step} onChange={(event) => onStep(Number(event.target.value))} aria-label="Grid">
      {[1, 0.5, 0.25, 0.1].map((each) => (
        <option key={each} value={each}>
          Snap {each}
        </option>
      ))}
    </select>
    <label>
      Floor{' '}
      <input
        type="number"
        min={1}
        max={FLOORS}
        value={floor}
        onChange={(event) => onFloor(Math.min(FLOORS, Math.max(1, Math.trunc(Number(event.target.value)))))}
      />
    </label>
    <button className="go" disabled={!sound} onClick={onTry}>
      Try
    </button>
  </header>
)
