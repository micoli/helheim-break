import { Switch as Radix } from 'radix-ui'
import type { ComponentProps } from 'react'
import { useField } from './field.ts'
import styles from './Switch.module.css'

export const Switch = (props: Omit<ComponentProps<typeof Radix.Root>, 'children' | 'className'>) => (
  <Radix.Root className={styles.switch} {...useField()} {...props}>
    <Radix.Thumb className={styles.thumb} />
  </Radix.Root>
)
