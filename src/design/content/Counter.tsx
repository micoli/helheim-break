import type { ReactNode } from 'react'
import styles from './Counter.module.css'

interface Props {
  count: number
  max?: number
  // What is counted, for screen readers.
  label: string
  // The element the counter is pinned on.
  children: ReactNode
}

export const Counter = ({ count, max = 99, label, children }: Props) => (
  <span className={styles.anchor}>
    {children}
    {count > 0 && (
      <span className={styles.counter} role="status" aria-label={`${count} ${label}`}>
        <span aria-hidden>{count > max ? `${max}+` : count}</span>
      </span>
    )}
  </span>
)
