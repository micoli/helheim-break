import type { ReactNode } from 'react'
import { cx } from '../foundations/cx.ts'
import type { FrameName } from '../foundations/frames.ts'
import ornament from '../foundations/Ornament.module.css'
import { Ornament } from '../foundations/Ornament.tsx'
import styles from './SettingRow.module.css'

interface Props {
  label: string
  frame?: FrameName
  // Puts a wide control, such as a slider, under the label on a phone.
  stacked?: boolean
  // The control, which has to carry its own accessible name.
  children: ReactNode
}

export const SettingRow = ({ label, frame = 'fan', stacked = false, children }: Props) => (
  <div className={cx(ornament.host, styles.row, stacked && styles.stacked)}>
    <Ornament frame={frame} size="s" />
    <span className={styles.label}>{label}</span>
    <div className={styles.control}>{children}</div>
  </div>
)
