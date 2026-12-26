import { type ComponentProps, useState } from 'react'
import { IconButton } from './IconButton.tsx'
import styles from './input.module.css'
import { TextInput } from './TextInput.tsx'

interface Props extends Omit<ComponentProps<'input'>, 'type'> {
  showLabel: string
  hideLabel: string
}

export const PasswordInput = ({ showLabel, hideLabel, autoComplete = 'current-password', ...rest }: Props) => {
  const [shown, setShown] = useState(false)
  return (
    <div className={styles.box}>
      <TextInput type={shown ? 'text' : 'password'} autoComplete={autoComplete} {...rest} />
      <IconButton
        className={styles.after}
        icon={shown ? 'eyeClosed' : 'eye'}
        label={shown ? hideLabel : showLabel}
        disabled={rest.disabled}
        onClick={() => setShown(!shown)}
      />
    </div>
  )
}
