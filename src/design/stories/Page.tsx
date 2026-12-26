import type { ReactNode } from 'react'
import { Divider, Heading, Stack, Text, Toaster } from '../index.ts'
import styles from './Page.module.css'

interface Props {
  title: string
  intro: string
  children: ReactNode
}

export const Page = ({ title, intro, children }: Props) => (
  <Toaster label="Notifications" closeLabel="Fermer">
    <main className={styles.page}>
      <Stack gap={2}>
        <Heading level={1} look="title">
          {title}
        </Heading>
        <Text tone="soft">{intro}</Text>
      </Stack>
      <Divider gem />
      {children}
    </main>
  </Toaster>
)
