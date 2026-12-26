import type { ReactNode } from 'react'
import { Divider } from '../foundations/Divider.tsx'
import styles from './Footer.module.css'

export const Footer = ({ children }: { children: ReactNode }) => (
  <footer className={styles.footer}>
    <Divider gem />
    <div className={styles.content}>{children}</div>
  </footer>
)
