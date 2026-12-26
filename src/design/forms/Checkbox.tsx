import { Checkbox as Radix } from 'radix-ui'
import { type ComponentProps, useId } from 'react'
import { Icon } from '../foundations/Icon.tsx'
import styles from './choice.module.css'

interface Props extends Omit<ComponentProps<typeof Radix.Root>, 'children' | 'className'> {
  label: string
}

export const Checkbox = ({ label, ...rest }: Props) => {
  const id = useId()
  return (
    <label className={styles.choice} htmlFor={id}>
      <Radix.Root id={id} className={styles.box} {...rest}>
        <Radix.Indicator className={styles.mark}>
          <Icon name={rest.checked === 'indeterminate' ? 'minus' : 'check'} size="s" />
        </Radix.Indicator>
      </Radix.Root>
      {label}
    </label>
  )
}
