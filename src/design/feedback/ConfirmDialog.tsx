import { AlertDialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { Button } from '../forms/Button.tsx'
import { Icon } from '../foundations/Icon.tsx'
import { Ornament } from '../foundations/Ornament.tsx'
import styles from './overlay.module.css'

interface Props {
  trigger: ReactNode
  title: string
  text: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
}

// Blocks until answered: a press outside does not close it.
export const ConfirmDialog = ({ trigger, title, text, confirmLabel, cancelLabel, onConfirm }: Props) => (
  <AlertDialog.Root>
    <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
    <AlertDialog.Portal>
      <AlertDialog.Overlay className={styles.veil} />
      <AlertDialog.Content className={styles.dialog}>
        <Ornament frame="notch" size="l" />
        <div className={`${styles.body} ${styles.centred}`}>
          <Icon name="skull" size="xl" />
          <AlertDialog.Title className={styles.title}>{title}</AlertDialog.Title>
          <AlertDialog.Description className={styles.intro}>{text}</AlertDialog.Description>
        </div>
        <div className={styles.actions}>
          <AlertDialog.Cancel asChild>
            <Button>{cancelLabel}</Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action asChild>
            <Button look="danger" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </AlertDialog.Action>
        </div>
      </AlertDialog.Content>
    </AlertDialog.Portal>
  </AlertDialog.Root>
)
