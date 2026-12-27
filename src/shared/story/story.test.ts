import { describe, expect, it } from 'vitest'
import { LINES } from '../../i18n/story.ts'
import { chanceOf, draw, oneOf, whole } from '../random.ts'
import { ROOMS } from '../room/rooms.ts'
import { CLASS_NAMES, CLASSES, type ClassName } from '../world/classes.ts'
import { ENDINGS } from '../world/facts.ts'
import { FLOORS } from '../world/fight.ts'
import { creditFloor, endRun, NEW_PROFILE, type Profile } from '../world/profile.ts'
import { LAST_FLOOR, type Run, startRun } from '../world/run.ts'
import { DIALOGUE_IDS, DIALOGUES, type DialogueId, type Place, RESIDENTS } from './dialogues.ts'
import { tell, waitingFor } from './story.ts'

const runOf = (name: ClassName, floor: number, seed = 1): Run => ({
  ...startRun(seed, ROOMS, { class: name, weapon: CLASSES[name].weapons[0], worn: [] }),
  floor,
})
const lost = (profile: Profile, floor = 1, name: ClassName = 'berserker'): Profile => endRun(profile, runOf(name, floor), 'lost', 'rusher')
const escaped = (profile: Profile, name: ClassName, seed: number): Profile => {
  const run = runOf(name, FLOORS, seed)
  return endRun(creditFloor(profile, run), run, 'won', null)
}

describe('the lines of a dialogue', () => {
  it.each(DIALOGUE_IDS)('are two to six, in both languages, short enough for a phone: %s', (id) => {
    const lines: readonly { fr: string; en: string }[] = LINES[id]
    expect(lines).toHaveLength(DIALOGUES[id].voices.length)
    expect(lines.length).toBeGreaterThanOrEqual(2)
    expect(lines.length).toBeLessThanOrEqual(6)
    for (const { fr, en } of lines)
      for (const text of [fr, en]) {
        expect(text.trim()).not.toBe('')
        expect(text.length).toBeLessThanOrEqual(180)
      }
  })

  it('belong to no dialogue that is gone', () => {
    expect(Object.keys(LINES)).toEqual(DIALOGUE_IDS)
  })
})

describe('dialogues', () => {
  // Whoever plays long enough, dying anywhere and hearing out everyone, up to the last floor there is.
  const heardUpTo = (lastFloor: number): Set<string> => {
    const chance = chanceOf(1)
    let profile = NEW_PROFILE
    const hearAll = (places: readonly Place[]) => {
      for (const place of places) {
        const id = waitingFor(profile, place)
        if (id) profile = tell(profile, id)
      }
    }
    for (let seed = 0; seed < 800; seed++) {
      const name = oneOf(chance, CLASS_NAMES)
      // Not before the heroes have told their past, which an escape ends.
      const isWon = seed > 600 && draw(chance) < 0.2
      const last = isWon ? lastFloor : whole(chance, 1, lastFloor)
      for (let floor = 1; floor < last; floor++) profile = creditFloor(profile, runOf(name, floor, seed))
      const run = runOf(name, last, seed)
      if (isWon) profile = creditFloor(profile, run)
      const ending = isWon ? 'won' : oneOf(chance, ENDINGS.slice(1))
      profile = endRun(profile, run, ending, oneOf(chance, ['rusher', 'shooter', 'brute', 'garm']))
      hearAll(['death', 'ending', ...RESIDENTS])
    }
    return new Set(profile.told)
  }

  it('can all be reached', () => {
    const heard = heardUpTo(FLOORS)
    expect(DIALOGUE_IDS.filter((id) => !heard.has(id))).toEqual([])
  })

  it('can all be reached today, but for the conclusions', () => {
    const heard = heardUpTo(LAST_FLOOR)
    const isLeft = (id: DialogueId) => LAST_FLOOR < FLOORS && DIALOGUES[id].place === 'ending'
    expect(DIALOGUE_IDS.filter((id) => !heard.has(id))).toEqual(DIALOGUE_IDS.filter(isLeft))
  })

  it('never play twice', () => {
    const once = tell(NEW_PROFILE, 'keeper-welcome')
    expect(waitingFor(NEW_PROFILE, 'keeper')).toBe('keeper-welcome')
    expect(waitingFor(once, 'keeper')).toBeNull()
    expect(tell(once, 'keeper-welcome')).toBe(once)
  })
})

describe('the past of a hero', () => {
  it('is told by the hero back from the last run, over their own runs', () => {
    const met = tell(NEW_PROFILE, 'smith-welcome')
    const back = lost(met)
    expect(waitingFor(met, 'smith')).toBeNull()
    expect(waitingFor(back, 'smith')).toBe('berserker-1')
    const told = tell(back, 'berserker-1')
    expect(waitingFor(lost(told), 'smith')).toBeNull()
    expect(waitingFor(lost(lost(told)), 'smith')).toBe('berserker-2')
    expect(waitingFor(lost(back, 1, 'scout'), 'smith')).toBeNull()
  })
})

describe('Hel', () => {
  it('speaks according to who dealt the death, where, and how often', () => {
    const first = lost(NEW_PROFILE, 9)
    expect(waitingFor(first, 'death')).toBe('hel-first-death')
    const known = tell(first, 'hel-first-death')
    expect(waitingFor(known, 'death')).toBe('hel-floor-9')
    expect(waitingFor(lost(known, 2), 'death')).toBe('hel-rusher')
    expect(waitingFor(endRun(known, runOf('scout', 2), 'lost', 'garm'), 'death')).toBe('hel-garm')
    expect(waitingFor(endRun(known, runOf('scout', 2), 'abandoned', null), 'death')).toBe('hel-first-surrender')
  })

  it('says nothing of a victory', () => {
    const run = runOf('berserker', LAST_FLOOR)
    expect(waitingFor(endRun(creditFloor(lost(NEW_PROFILE), run), run, 'won', null), 'death')).toBeNull()
  })
})

describe('an escape', () => {
  it('ends the story of its hero, and that of all four gives the true ending', () => {
    let profile: Profile = { ...NEW_PROFILE, told: ['keeper-welcome', 'smith-welcome', 'ratatoskr-welcome'] }
    for (const [i, name] of CLASS_NAMES.entries()) {
      profile = escaped(profile, name, i)
      expect(waitingFor(profile, 'ending')).toBe(`${name}-end`)
      profile = tell(profile, `${name}-end`)
      expect(profile.facts.escaped).toHaveLength(i + 1)
      expect(RESIDENTS.map((resident) => waitingFor(profile, resident))).not.toContain(`${name}-1`)
      expect(waitingFor(profile, 'ending')).toBe(i === 3 ? 'true-end' : null)
    }
    expect(waitingFor(tell(profile, 'true-end'), 'ending')).toBeNull()
    expect(escaped(profile, 'scout', 9).facts.escaped).toHaveLength(4)
  })

  it('takes the hundredth floor', () => {
    expect(creditFloor(NEW_PROFILE, runOf('scout', FLOORS - 10)).facts.escaped).toEqual([])
  })
})
