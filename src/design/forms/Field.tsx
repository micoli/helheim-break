import { Label } from 'radix-ui'
import { type ReactNode, useId, useMemo } from 'react'
import { Icon } from '../foundations/Icon.tsx'
import styles from './Field.module.css'
import { FieldContext } from './field.ts'

interface Props {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}

export const Field = ({ label, hint, error, required, children }: Props) => {
  const id = useId()
  const note = error ?? hint
  const links = useMemo(
    () => ({
      id,
      'aria-describedby': note ? `${id}-note` : undefined,
      'aria-invalid': error ? (true as const) : undefined,
      required,
    }),
    [id, note, error, required],
  )
  return (
    <div className={styles.field}>
      <Label.Root className={styles.label} htmlFor={id}>
        {label}
        {required && <span aria-hidden> *</span>}
      </Label.Root>
      <FieldContext value={links}>{children}</FieldContext>
      {note && (
        <p id={`${id}-note`} className={error ? styles.error : styles.hint}>
          {error && <Icon name="warning" size="s" />}
          {note}
        </p>
      )}
    </div>
  )
}
