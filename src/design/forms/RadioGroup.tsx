import { RadioGroup as Radix } from 'radix-ui'
import { type ComponentProps, useId } from 'react'
import styles from './choice.module.css'
import type { Option } from './option.ts'

interface Props extends Omit<ComponentProps<typeof Radix.Root>, 'children' | 'className'> {
  label: string
  options: Option[]
}

export const RadioGroup = ({ label, options, ...rest }: Props) => {
  const id = useId()
  return (
    <Radix.Root className={styles.group} aria-label={label} {...rest}>
      <span className={styles.legend} aria-hidden>
        {label}
      </span>
      {options.map(({ value, label, hint, disabled }) => (
        <label key={value} className={styles.choice} htmlFor={`${id}-${value}`}>
          <Radix.Item id={`${id}-${value}`} className={styles.radio} value={value} disabled={disabled}>
            <Radix.Indicator className={styles.dot} />
          </Radix.Item>
          <span>
            {label}
            {hint && <small>{hint}</small>}
          </span>
        </label>
      ))}
    </Radix.Root>
  )
}
