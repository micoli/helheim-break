import type { ReactNode } from 'react'
import { cx } from '../foundations/cx.ts'
import { Icon } from '../foundations/Icon.tsx'
import ornament from '../foundations/Ornament.module.css'
import { Ornament } from '../foundations/Ornament.tsx'
import { TONE_ICONS, type Tone } from '../foundations/tones.ts'
import tones from '../styles/tones.module.css'
import styles from './Alert.module.css'

interface Props {
  tone?: Tone
  title: string
  children?: ReactNode
}

export const Alert = ({ tone = 'info', title, children }: Props) => (
  <div className={cx(ornament.host, styles.alert, tones[tone])} role={tone === 'error' ? 'alert' : 'status'}>
    <Ornament frame="chamfer" size="s" />
    <Icon name={TONE_ICONS[tone]} />
    <div>
      <strong>{title}</strong>
      {children && <div className={styles.body}>{children}</div>}
    </div>
  </div>
)
