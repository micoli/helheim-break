import { AspectRatio } from 'radix-ui'
import type { ReactNode } from 'react'
import styles from './Media.module.css'

interface Props {
  ratio?: number
  caption?: string
  // An image, a video or a drawing, which fills the frame.
  children: ReactNode
}

export const Media = ({ ratio = 16 / 9, caption, children }: Props) => (
  <figure className={styles.media}>
    <div className={styles.frame}>
      <AspectRatio.Root ratio={ratio}>{children}</AspectRatio.Root>
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
)
