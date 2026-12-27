import { useEffect, useState } from 'react'
import { type PreviewName, previewOf } from '../game/previews.ts'

// Null until it is drawn.
export const usePreview = (name: PreviewName): string | null => {
  const [picture, setPicture] = useState<{ name: PreviewName; url: string } | null>(null)
  useEffect(() => {
    let isStale = false
    previewOf(name)
      .then((url) => isStale || setPicture({ name, url }))
      .catch(() => {})
    return () => {
      isStale = true
    }
  }, [name])
  return picture?.name === name ? picture.url : null
}
