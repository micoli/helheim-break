import type { Profile } from '../world/profile.ts'
import { DIALOGUE_IDS, DIALOGUES, type DialogueId, type Place } from './dialogues.ts'

export const waitingFor = ({ facts, told }: Profile, place: Place): DialogueId | null =>
  DIALOGUE_IDS.find((id) => DIALOGUES[id].place === place && !told.includes(id) && DIALOGUES[id].when(facts)) ?? null

// To be called once a dialogue is over, or skipped.
export const tell = (profile: Profile, id: DialogueId): Profile =>
  profile.told.includes(id) ? profile : { ...profile, told: [...profile.told, id] }
