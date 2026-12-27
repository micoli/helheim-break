import { Slider as Radix } from 'radix-ui'
import styles from './Slider.module.css'

interface Props {
  label: string
  value: number
  onChange: (value: number) => void
  // Once the thumb is let go.
  onCommit?: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  format?: (value: number) => string
}

export const Slider = ({ label, value, onChange, onCommit, min = 0, max = 100, step = 1, disabled, format = String }: Props) => (
  <div className={styles.slider}>
    <Radix.Root
      className={styles.root}
      value={[value]}
      onValueChange={([next]) => next !== undefined && onChange(next)}
      onValueCommit={([next]) => next !== undefined && onCommit?.(next)}
      {...{ min, max, step, disabled }}
    >
      <Radix.Track className={styles.track}>
        <Radix.Range className={styles.range} />
      </Radix.Track>
      <Radix.Thumb className={styles.thumb} aria-label={label} aria-valuetext={format(value)} />
    </Radix.Root>
    <output className={styles.value}>{format(value)}</output>
  </div>
)
