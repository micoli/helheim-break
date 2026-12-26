import { cx } from '../foundations/cx.ts'
import styles from './Skeleton.module.css'

interface Props {
  shape?: 'text' | 'title' | 'media' | 'slot'
  lines?: number
}

// Decorative: the area it stands for carries `aria-busy`.
export const Skeleton = ({ shape = 'text', lines = 1 }: Props) => (
  <div className={styles.lines} aria-hidden>
    {Array.from({ length: lines }, (_, i) => (
      <span key={i} className={cx(styles.bone, styles[shape])} />
    ))}
  </div>
)
