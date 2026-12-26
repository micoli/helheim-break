import type { ComponentProps } from 'react'
import { cx } from './cx.ts'
import styles from './Heading.module.css'

interface Props extends ComponentProps<'h2'> {
  level?: 1 | 2 | 3 | 4
  look?: 'display' | 'title' | 'heading' | 'label'
}

const LOOKS = { 1: 'display', 2: 'title', 3: 'heading', 4: 'label' } as const

export const Heading = ({ level = 2, look = LOOKS[level], className, ...rest }: Props) => {
  const Tag = `h${level}` as const
  return <Tag className={cx(styles.base, styles[look], className)} {...rest} />
}
