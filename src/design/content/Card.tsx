import type { ReactNode } from 'react'
import { cx } from '../foundations/cx.ts'
import { Divider } from '../foundations/Divider.tsx'
import type { FrameName } from '../foundations/frames.ts'
import { Heading } from '../foundations/Heading.tsx'
import { Icon } from '../foundations/Icon.tsx'
import type { IconName } from '../foundations/icons.ts'
import ornament from '../foundations/Ornament.module.css'
import { Ornament } from '../foundations/Ornament.tsx'
import styles from './Card.module.css'

interface Props {
  title: string
  subtitle?: string
  frame?: FrameName
  // A medallion on the top edge, with a golden heading.
  crest?: IconName
  media?: ReactNode
  footer?: ReactNode
  children?: ReactNode
}

export const Card = ({ title, subtitle, frame = 'knot', crest, media, footer, children }: Props) => (
  <article className={cx(ornament.host, styles.card, crest && styles.crested)}>
    <Ornament frame={frame} />
    {crest && (
      <span className={styles.crest}>
        <Icon name={crest} />
      </span>
    )}
    {media}
    <div className={styles.heading}>
      <Heading level={3} className={styles.title}>
        {title}
      </Heading>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {!crest && <Divider />}
    <div className={styles.body}>{children}</div>
    {footer && <div className={styles.footer}>{footer}</div>}
  </article>
)
