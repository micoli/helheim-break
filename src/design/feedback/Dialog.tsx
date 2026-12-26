import { Dialog as Radix } from 'radix-ui'
import type { ReactNode } from 'react'
import { IconButton } from '../forms/IconButton.tsx'
import type { FrameName } from '../foundations/frames.ts'
import { Ornament } from '../foundations/Ornament.tsx'
import styles from './overlay.module.css'

interface Props {
  trigger?: ReactNode
  title: string
  intro?: string
  closeLabel: string
  frame?: FrameName
  // Each of them closes the dialog.
  actions?: ReactNode[]
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export const Dialog = ({ trigger, title, intro, closeLabel, frame = 'knot', actions, open, onOpenChange, children }: Props) => (
  <Radix.Root open={open} onOpenChange={onOpenChange}>
    {trigger && <Radix.Trigger asChild>{trigger}</Radix.Trigger>}
    <Radix.Portal>
      <Radix.Overlay className={styles.veil} />
      <Radix.Content className={styles.dialog} {...(!intro && { 'aria-describedby': undefined })}>
        <Ornament frame={frame} />
        <div className={styles.head}>
          <Radix.Title className={styles.title}>{title}</Radix.Title>
          <Radix.Close asChild>
            <IconButton icon="close" label={closeLabel} />
          </Radix.Close>
        </div>
        <div className={styles.body}>
          {intro && <Radix.Description className={styles.intro}>{intro}</Radix.Description>}
          {children}
        </div>
        {actions && (
          <div className={styles.actions}>
            {actions.map((action, i) => (
              <Radix.Close key={i} asChild>
                {action}
              </Radix.Close>
            ))}
          </div>
        )}
      </Radix.Content>
    </Radix.Portal>
  </Radix.Root>
)
