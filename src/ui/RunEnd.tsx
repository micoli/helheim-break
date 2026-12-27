import { useState } from 'react'
import type { DialogueId } from '../shared/story/dialogues.ts'
import { waitingFor } from '../shared/story/story.ts'
import type { Profile } from '../shared/world/profile.ts'
import { DialogueScene } from './DialogueScene.tsx'
import { Summary, type SummaryProps } from './Summary.tsx'

interface Props extends SummaryProps {
  profile: Profile
  onTold: (id: DialogueId) => void
}

// A single comment of Hel, or as many conclusions as were earned, then the summary.
export const RunEnd = ({ profile, onTold, ...summary }: Props) => {
  const { isTrial } = summary
  const [comment, setComment] = useState(() => (isTrial ? null : waitingFor(profile, 'death')))
  const dialogue = comment ?? (isTrial ? null : waitingFor(profile, 'ending'))
  if (!dialogue) return <Summary {...summary} />
  const close = () => {
    onTold(dialogue)
    setComment(null)
  }
  return <DialogueScene key={dialogue} id={dialogue} onDone={close} />
}
