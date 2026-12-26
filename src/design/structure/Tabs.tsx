import { Tabs as Radix } from 'radix-ui'
import type { ReactNode } from 'react'
import styles from './Tabs.module.css'

interface Tab {
  id: string
  label: string
  content: ReactNode
  disabled?: boolean
}

interface Props {
  label: string
  tabs: Tab[]
  initial?: string
}

export const Tabs = ({ label, tabs, initial = tabs[0]?.id }: Props) => (
  <Radix.Root defaultValue={initial}>
    <div className={styles.rail}>
      <Radix.List className={styles.list} aria-label={label}>
        {tabs.map(({ id, label, disabled }) => (
          <Radix.Trigger key={id} className={styles.tab} value={id} disabled={disabled}>
            {label}
          </Radix.Trigger>
        ))}
      </Radix.List>
    </div>
    {tabs.map(({ id, content }) => (
      <Radix.Content key={id} className={styles.content} value={id}>
        {content}
      </Radix.Content>
    ))}
  </Radix.Root>
)
