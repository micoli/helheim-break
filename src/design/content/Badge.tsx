import type { ReactNode } from 'react'
import { cx } from '../foundations/cx.ts'
import type { Tone } from '../foundations/tones.ts'
import tones from '../styles/tones.module.css'
import styles from './Badge.module.css'

interface Props {
  tone?: Tone | 'gold'
  children: ReactNode
}

export const Badge = ({ tone = 'gold', children }: Props) => <span className={cx(styles.badge, tones[tone])}>{children}</span>
