import { PROP_NAMES, type PropName } from '../shared/room/catalog.ts'

interface Props {
  model: PropName
  onModel: (model: PropName) => void
}

export const PropPicker = ({ model, onModel }: Props) => (
  <section className="models">
    <h3>Prop</h3>
    {PROP_NAMES.map((name) => (
      <button key={name} className={name === model ? 'on' : ''} onClick={() => onModel(name)}>
        {name}
      </button>
    ))}
  </section>
)
