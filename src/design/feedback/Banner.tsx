import type { ReactNode } from 'react'
import { IconButton } from '../forms/IconButton.tsx'
import { cx } from '../foundations/cx.ts'
import { Icon } from '../foundations/Icon.tsx'
import { TONE_ICONS, type Tone } from '../foundations/tones.ts'
import tones from '../styles/tones.module.css'
import styles from './Banner.module.css'

interface Props {
  tone?: Tone
  closeLabel: string
  onClose: () => void
  action?: ReactNode
  children: ReactNode
}

// Runs across the whole page, above the header.
export const Banner = ({ tone = 'info', closeLabel, onClose, action, children }: Props) => (
  <div className={cx(styles.banner, tones[tone])} role="status">
    <Icon name={TONE_ICONS[tone]} size="s" />
    <span>{children}</span>
    {action}
    <IconButton icon="close" label={closeLabel} onClick={onClose} />
  </div>
)
