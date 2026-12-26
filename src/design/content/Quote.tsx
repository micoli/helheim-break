import type { ReactNode } from 'react'
import { Icon } from '../foundations/Icon.tsx'
import styles from './Quote.module.css'

interface Props {
  author: string
  source?: string
  children: ReactNode
}

export const Quote = ({ author, source, children }: Props) => (
  <figure className={styles.quote}>
    <Icon name="quote" size="l" />
    <blockquote>{children}</blockquote>
    <figcaption>
      {author}
      {source && <cite>, {source}</cite>}
    </figcaption>
  </figure>
)
