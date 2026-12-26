import type { ReactNode } from 'react'
import styles from './Header.module.css'

interface Props {
  brand: ReactNode
  start?: ReactNode
  // Hidden on narrow screens, where a drawer or a dock takes over.
  nav?: ReactNode
  end?: ReactNode
}

export const Header = ({ brand, start, nav, end }: Props) => (
  <header className={styles.header}>
    {start}
    <div className={styles.brand}>{brand}</div>
    {nav && <div className={styles.nav}>{nav}</div>}
    {end && <div className={styles.end}>{end}</div>}
  </header>
)
