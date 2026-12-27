import { useEffect, useState } from 'react'
import { DEFAULT_LAYOUT, type Layout } from './keyLabels.ts'

interface LayoutNavigator {
  keyboard?: { getLayoutMap?: () => Promise<Layout> }
}

export const useLayout = (): Layout => {
  const [layout, setLayout] = useState(DEFAULT_LAYOUT)
  useEffect(() => {
    const { keyboard } = navigator as LayoutNavigator
    keyboard
      ?.getLayoutMap?.()
      .then(setLayout)
      .catch(() => {})
  }, [])
  return layout
}
