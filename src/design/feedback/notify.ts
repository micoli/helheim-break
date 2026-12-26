import { createContext, useContext } from 'react'
import type { Tone } from '../foundations/tones.ts'

export interface Notice {
  title: string
  text?: string
  tone?: Tone
}

export const NotifyContext = createContext<((notice: Notice) => void) | null>(null)

export const useNotify = () => {
  const notify = useContext(NotifyContext)
  if (!notify) throw new Error('useNotify needs a Toaster around it')
  return notify
}
