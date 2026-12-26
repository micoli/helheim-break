import type { ReactNode } from 'react'
import { Heading, Stack, Text } from '../index.ts'
import styles from './Page.module.css'

interface Props {
  title: string
  note?: string
  children: ReactNode
}

export const Section = ({ title, note, children }: Props) => (
  <section className={styles.section}>
    <Stack gap={1}>
      <Heading level={2} look="heading">
        {title}
      </Heading>
      {note && (
        <Text tone="muted" size="small">
          {note}
        </Text>
      )}
    </Stack>
    <div className={styles.content}>{children}</div>
  </section>
)
