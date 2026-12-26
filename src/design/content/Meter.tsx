import { Progress } from 'radix-ui'
import type { CSSProperties } from 'react'
import { cx } from '../foundations/cx.ts'
import styles from './Meter.module.css'

interface Props {
  label: string
  value: number
  max?: number
  tone?: 'health' | 'special' | 'boss' | 'plain'
  // Shows the label and figures above the bar.
  detailed?: boolean
}

export const Meter = ({ label, value, max = 100, tone = 'plain', detailed = false }: Props) => {
  const held = Math.max(0, Math.min(max, value))
  return (
    <div className={styles.meter}>
      {detailed && (
        <div className={styles.detail} aria-hidden>
          <span>{label}</span>
          <span>
            {held} / {max}
          </span>
        </div>
      )}
      <Progress.Root className={cx(styles.track, styles[tone])} value={held} max={max} aria-label={label}>
        <Progress.Indicator className={styles.fill} style={{ '--share': held / max } as CSSProperties} />
      </Progress.Root>
    </div>
  )
}
