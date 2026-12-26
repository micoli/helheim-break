import { ToggleGroup } from 'radix-ui'
import type { Option } from './option.ts'
import styles from './Segments.module.css'

interface Props {
  label: string
  options: Option[]
  value: string
  onChange: (value: string) => void
}

export const Segments = ({ label, options, value, onChange }: Props) => (
  <ToggleGroup.Root
    className={styles.segments}
    type="single"
    aria-label={label}
    value={value}
    // Radix gives an empty value when the current choice is pressed again.
    onValueChange={(next) => next && onChange(next)}
  >
    {options.map(({ value, label, disabled }) => (
      <ToggleGroup.Item key={value} className={styles.segment} value={value} disabled={disabled}>
        {label}
      </ToggleGroup.Item>
    ))}
  </ToggleGroup.Root>
)
