import type { ReactNode } from 'react'
import { Icon } from '../foundations/Icon.tsx'
import type { IconName } from '../foundations/icons.ts'
import styles from './List.module.css'

interface Entry {
  id: string
  title: string
  text?: string
  icon?: IconName
  end?: ReactNode
}

export const List = ({ entries }: { entries: Entry[] }) => (
  <ul className={styles.list}>
    {entries.map(({ id, title, text, icon, end }) => (
      <li key={id}>
        {icon && <Icon name={icon} />}
        <div>
          <strong>{title}</strong>
          {text && <p>{text}</p>}
        </div>
        {end && <span className={styles.end}>{end}</span>}
      </li>
    ))}
  </ul>
)
