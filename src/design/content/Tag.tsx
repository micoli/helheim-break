import { Icon } from '../foundations/Icon.tsx'
import styles from './Tag.module.css'

interface Props {
  label: string
  // Without both, the tag cannot be removed.
  onRemove?: () => void
  removeLabel?: string
}

export const Tag = ({ label, onRemove, removeLabel }: Props) => (
  <span className={styles.tag}>
    {label}
    {onRemove && (
      <button type="button" aria-label={removeLabel} onClick={onRemove}>
        <Icon name="close" size="s" />
      </button>
    )}
  </span>
)
