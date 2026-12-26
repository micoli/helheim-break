import styles from './Contents.module.css'

interface Entry {
  id: string
  label: string
}

interface Props {
  title: string
  // The ids of the sections of the page.
  entries: Entry[]
  current?: string
}

export const Contents = ({ title, entries, current }: Props) => (
  <nav className={styles.contents} aria-label={title}>
    <strong>{title}</strong>
    <ol>
      {entries.map(({ id, label }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={id === current ? 'location' : undefined}>
            {label}
          </a>
        </li>
      ))}
    </ol>
  </nav>
)
