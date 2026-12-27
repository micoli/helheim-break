import { useCallback, useRef, useState } from 'react'
import { loadProfile, saveProfile } from '../game/profileStore.ts'
import { NEW_PROFILE, type Profile } from '../shared/world/profile.ts'

export const useProfile = () => {
  const [{ isSetAside, ...first }] = useState(loadProfile)
  const [profile, setProfile] = useState(first.profile ?? NEW_PROFILE)
  const latest = useRef(profile)

  // Starts from what is stored, which another tab may have changed.
  const change = useCallback((edit: (profile: Profile) => Profile) => {
    const next = edit(loadProfile().profile ?? latest.current)
    latest.current = next
    saveProfile(next)
    setProfile(next)
  }, [])

  return { profile, isSetAside, change }
}
