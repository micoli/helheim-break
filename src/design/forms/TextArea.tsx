import type { ComponentProps } from 'react'
import { cx } from '../foundations/cx.ts'
import { useField } from './field.ts'
import styles from './input.module.css'

export const TextArea = ({ className, ...rest }: ComponentProps<'textarea'>) => (
  <textarea className={cx(styles.input, styles.area, className)} {...useField()} {...rest} />
)
