import type { ReactNode } from 'react'
import { Heading, Stack, Text } from '../design/index.ts'

interface Props {
  title: string
  subtitle: string
  // Always in sight, below what scrolls.
  actions: ReactNode
  children: ReactNode
}

// Its body is a list of sections that scrolls above the way on.
export const ScrollScreen = ({ title, subtitle, actions, children }: Props) => (
  <main className="halt">
    <div className="halt-body">
      <Stack className="halt-sections" gap={5}>
        <Stack className="halt-title" gap={1}>
          <Heading level={1} look="title">
            {title}
          </Heading>
          <Text tone="soft">{subtitle}</Text>
        </Stack>
        {children}
      </Stack>
    </div>
    <Stack className="halt-actions" row gap={3}>
      {actions}
    </Stack>
  </main>
)
