import { Dialog as Radix } from 'radix-ui'
import type { ReactNode } from 'react'
import { IconButton } from '../forms/IconButton.tsx'
import styles from './overlay.module.css'

interface Props {
  trigger: ReactNode
  title: string
  closeLabel: string
  side?: 'left' | 'right' | 'bottom'
  children: ReactNode
}

export const Drawer = ({ trigger, title, closeLabel, side = 'left', children }: Props) => (
  <Radix.Root>
    <Radix.Trigger asChild>{trigger}</Radix.Trigger>
    <Radix.Portal>
      <Radix.Overlay className={styles.veil} />
      <Radix.Content className={styles.drawer} data-side={side} aria-describedby={undefined}>
        <div className={styles.head}>
          <Radix.Title className={styles.title}>{title}</Radix.Title>
          <Radix.Close asChild>
            <IconButton icon="close" label={closeLabel} />
          </Radix.Close>
        </div>
        <div className={styles.body}>{children}</div>
      </Radix.Content>
    </Radix.Portal>
  </Radix.Root>
)
