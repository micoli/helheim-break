import { Toast as Radix } from 'radix-ui'
import { IconButton } from '../forms/IconButton.tsx'
import { cx } from '../foundations/cx.ts'
import { Icon } from '../foundations/Icon.tsx'
import ornament from '../foundations/Ornament.module.css'
import { Ornament } from '../foundations/Ornament.tsx'
import { TONE_ICONS } from '../foundations/tones.ts'
import tones from '../styles/tones.module.css'
import type { Notice } from './notify.ts'
import styles from './Toast.module.css'

interface Props extends Notice {
  closeLabel: string
  onClose: () => void
}

export const Toast = ({ title, text, tone = 'info', closeLabel, onClose }: Props) => (
  <Radix.Root
    className={cx(ornament.host, styles.toast, tones[tone])}
    type={tone === 'error' ? 'foreground' : 'background'}
    onOpenChange={(open) => !open && onClose()}
  >
    <Ornament frame="chamfer" size="s" />
    <Icon name={TONE_ICONS[tone]} />
    <div className={styles.text}>
      <Radix.Title className={styles.title}>{title}</Radix.Title>
      {text && <Radix.Description className={styles.description}>{text}</Radix.Description>}
    </div>
    <Radix.Close asChild>
      <IconButton icon="close" label={closeLabel} />
    </Radix.Close>
  </Radix.Root>
)
