import { useCallback, useRef, useState } from 'react'
import { changeProfile, type Held, loadProfile } from '../game/profileStore.ts'
import { NEW_PROFILE, type Profile } from '../shared/world/profile.ts'

const firstHeld = (): Held => {
  const { profile, isSetAside } = loadProfile()
  return { profile: profile ?? NEW_PROFILE, trouble: isSetAside ? 'set-aside' : null }
}

export const useProfile = () => {
  const [held, setHeld] = useState(firstHeld)
  const latest = useRef(held)

  const change = useCallback((edit: (profile: Profile) => Profile) => {
    latest.current = changeProfile(latest.current, edit)
    setHeld(latest.current)
  }, [])

  return { ...held, change }
}
