import type { RoomJson } from '../shared/room/schema.ts'
import { canRemove, turned } from './edits.ts'
import { isShape, type Selection } from './elements.ts'
import { PropPicker } from './PropPicker.tsx'

interface Props {
  json: RoomJson
  selection: Selection
  onChange: (json: RoomJson) => void
  onRemove: () => void
}

export const Inspector = ({ json, selection, onChange, onRemove }: Props) => {
  const { list, index } = selection
  const isTurned = list === 'props' || list === 'chest'
  const prop = list === 'props' ? json.props[index] : null
  return (
    <section>
      <h3>
        {list} {list === 'entry' || list === 'chest' ? '' : index + 1}
      </h3>
      {isShape(list) && <p className="hint">Drag a corner to move it. Double-click an edge to add a corner, a corner to remove it.</p>}
      {prop && (
        <PropPicker
          model={prop.model}
          onModel={(model) => onChange({ ...json, props: json.props.map((each, i) => (i === index ? { ...each, model } : each)) })}
        />
      )}
      {isTurned && <button onClick={() => onChange(turned(json, selection, Math.PI / 8))}>Turn (space)</button>}
      <button disabled={!canRemove(json, selection)} onClick={onRemove}>
        Delete
      </button>
    </section>
  )
}
