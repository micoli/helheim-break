import styles from './Spinner.module.css'

interface Props {
  size?: 's' | 'm' | 'l'
  // Leave out when something around it already says that it loads.
  label?: string
}

export const Spinner = ({ size = 'm', label }: Props) => (
  <span className={styles.spinner} data-size={size} role={label ? 'status' : undefined}>
    <svg viewBox="0 0 48 48" aria-hidden>
      <path className={styles.outer} d="M24 3L45 24L24 45L3 24Z" pathLength={100} />
      <path className={styles.inner} d="M12 12H36V36H12Z" pathLength={100} />
      <path className={styles.gem} d="M24 19L29 24L24 29L19 24Z" />
    </svg>
    {label && <span>{label}</span>}
  </span>
)
