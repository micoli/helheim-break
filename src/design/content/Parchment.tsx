import type { ReactNode } from 'react'
import styles from './Parchment.module.css'

export const Parchment = ({ children }: { children: ReactNode }) => (
  <div className={styles.parchment}>
    <div className={styles.sheet}>{children}</div>
  </div>
)
