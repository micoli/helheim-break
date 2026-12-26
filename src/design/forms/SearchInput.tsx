import { type ComponentProps, useRef } from 'react'
import { Icon } from '../foundations/Icon.tsx'
import { IconButton } from './IconButton.tsx'
import styles from './input.module.css'
import { TextInput } from './TextInput.tsx'

interface Props extends Omit<ComponentProps<'input'>, 'type' | 'value' | 'onChange' | 'ref'> {
  value: string
  onChange: (value: string) => void
  clearLabel: string
}

export const SearchInput = ({ value, onChange, clearLabel, ...rest }: Props) => {
  const input = useRef<HTMLInputElement>(null)
  const clear = () => {
    onChange('')
    input.current?.focus()
  }
  return (
    <div className={styles.box}>
      <span className={styles.before}>
        <Icon name="search" size="s" />
      </span>
      <TextInput ref={input} type="search" value={value} onChange={(event) => onChange(event.target.value)} {...rest} />
      {value && <IconButton className={styles.after} icon="close" label={clearLabel} onClick={clear} />}
    </div>
  )
}
