import styles from './Icon.module.css'
import { ICONS, type IconName } from './icons.ts'

interface Props {
  name: IconName
  size?: 's' | 'm' | 'l' | 'xl'
  // Leave out when a text beside it says the same.
  label?: string
}

export const Icon = ({ name, size = 'm', label }: Props) => (
  <svg className={styles[size]} viewBox="0 0 24 24" role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label}>
    <path d={ICONS[name]} />
  </svg>
)
