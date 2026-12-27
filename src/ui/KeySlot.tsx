import { T } from '../i18n/texts.ts'

interface Props {
  action: string
  slot: number
  label: string | null
  isAwaited: boolean
  onChoose: () => void
}

export const KeySlot = ({ action, slot, label, isAwaited, onChoose }: Props) => {
  const shown = isAwaited ? T.pressKey : label
  return (
    <button
      type="button"
      className="key-slot"
      aria-label={T.keySlot(action, slot, shown ?? T.noKey)}
      aria-pressed={isAwaited}
      onClick={onChoose}
    >
      {shown ?? '—'}
    </button>
  )
}
