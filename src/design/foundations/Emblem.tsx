import styles from './Emblem.module.css'
import { EMBLEMS, type EmblemName } from './emblems.ts'

interface Props {
  name: EmblemName
  size?: 'm' | 'l'
}

export const Emblem = ({ name, size = 'm' }: Props) => (
  <svg className={styles[size]} viewBox="0 0 100 100" aria-hidden>
    <path d={EMBLEMS[name]} />
  </svg>
)
