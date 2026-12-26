import { Separator } from 'radix-ui'
import styles from './Divider.module.css'

export const Divider = ({ gem = false }: { gem?: boolean }) => (
  <Separator.Root decorative className={styles.divider}>
    {gem && <span className={styles.gem} />}
  </Separator.Root>
)
