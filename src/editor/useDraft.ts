import { useCallback, useState } from 'react'
import type { RoomJson } from '../shared/room/schema.ts'

interface Draft {
  json: RoomJson | null
  past: RoomJson[]
  future: RoomJson[]
  saved: RoomJson | null
}

const HISTORY = 200

export const useDraft = () => {
  const [draft, setDraft] = useState<Draft>({ json: null, past: [], future: [], saved: null })

  const load = useCallback((json: RoomJson) => setDraft({ json, past: [], future: [], saved: json }), [])

  const change = useCallback(
    // `continuing` amends the last change instead of adding one to undo.
    (json: RoomJson, continuing = false) =>
      setDraft((current) => {
        if (!current.json || json === current.json) return current
        if (continuing) return { ...current, json }
        return { ...current, json, past: [...current.past.slice(-HISTORY), current.json], future: [] }
      }),
    [],
  )

  const undo = useCallback(
    () =>
      setDraft((current) => {
        const json = current.past.at(-1)
        if (!json) return current
        return { ...current, json, past: current.past.slice(0, -1), future: [current.json!, ...current.future] }
      }),
    [],
  )

  const redo = useCallback(
    () =>
      setDraft((current) => {
        const [json, ...future] = current.future
        if (!json) return current
        return { ...current, json, past: [...current.past, current.json!], future }
      }),
    [],
  )

  const markSaved = useCallback(() => setDraft((current) => ({ ...current, saved: current.json })), [])

  return {
    json: draft.json,
    dirty: draft.json !== draft.saved,
    canUndo: draft.past.length > 0,
    canRedo: draft.future.length > 0,
    load,
    change,
    undo,
    redo,
    markSaved,
  }
}
