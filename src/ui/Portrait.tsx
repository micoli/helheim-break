import type { ComponentType } from 'react'
import type { Voice } from '../shared/story/dialogues.ts'
import { HelPortrait } from './portraits/HelPortrait.tsx'
import { KeeperPortrait } from './portraits/KeeperPortrait.tsx'
import { RatatoskrPortrait } from './portraits/RatatoskrPortrait.tsx'
import { SmithPortrait } from './portraits/SmithPortrait.tsx'
import { SvalaPortrait } from './portraits/SvalaPortrait.tsx'
import { TorleifPortrait } from './portraits/TorleifPortrait.tsx'
import { UlfPortrait } from './portraits/UlfPortrait.tsx'
import { YrsaPortrait } from './portraits/YrsaPortrait.tsx'

const DRAWINGS: Record<Voice, ComponentType> = {
  keeper: KeeperPortrait,
  smith: SmithPortrait,
  ratatoskr: RatatoskrPortrait,
  hel: HelPortrait,
  berserker: UlfPortrait,
  scout: SvalaPortrait,
  hunter: TorleifPortrait,
  volva: YrsaPortrait,
}

// Always beside the name of whoever it shows.
export const Portrait = ({ voice }: { voice: Voice }) => {
  const Drawing = DRAWINGS[voice]
  return (
    <svg className="portrait" viewBox="0 0 120 120" aria-hidden>
      <Drawing />
    </svg>
  )
}
