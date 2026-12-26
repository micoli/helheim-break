import { Select as Radix } from 'radix-ui'
import type { ComponentProps } from 'react'
import { Icon } from '../foundations/Icon.tsx'
import { Ornament } from '../foundations/Ornament.tsx'
import popup from '../styles/popup.module.css'
import { useField } from './field.ts'
import type { Option } from './option.ts'
import styles from './Select.module.css'

interface Props extends Omit<ComponentProps<typeof Radix.Root>, 'children'> {
  options: Option[]
  placeholder?: string
  // Needed outside of a field.
  label?: string
}

export const Select = ({ options, placeholder, label, ...rest }: Props) => {
  const { required, ...links } = useField()
  return (
    <Radix.Root required={required} {...rest}>
      <Radix.Trigger className={styles.trigger} aria-label={label} {...links}>
        <span className={styles.value}>
          <Radix.Value placeholder={placeholder} />
        </span>
        <Radix.Icon className={styles.arrow}>
          <Icon name="down" size="s" />
        </Radix.Icon>
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Content className={popup.popup} position="popper" sideOffset={6} collisionPadding={12}>
          <Ornament frame="plain" size="s" />
          <Radix.Viewport className={popup.scroll}>
            {options.map(({ value, label, disabled }) => (
              <Radix.Item key={value} className={popup.item} value={value} disabled={disabled}>
                <Radix.ItemText>{label}</Radix.ItemText>
                <Radix.ItemIndicator className={popup.mark}>
                  <Icon name="check" size="s" />
                </Radix.ItemIndicator>
              </Radix.Item>
            ))}
          </Radix.Viewport>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  )
}
