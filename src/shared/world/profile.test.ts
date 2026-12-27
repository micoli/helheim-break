import { describe, expect, it } from 'vitest'
import { compileRoom } from '../room/compile.ts'
import { ROOMS } from '../room/rooms.ts'
import { ashesOn } from './ashes.ts'
import { NO_POINTS, pointsIn } from './attributes.ts'
import { CLASS_NAMES, CLASSES } from './classes.ts'
import { COMFORT_IDS, HACKSILVER_STEP } from './comforts.ts'
import { WIDE_OFFERS } from './equipment.ts'
import { FLOORS } from './fight.ts'
import { gateHacksilver, isBossFloor } from './gates.ts'
import { GIFT_IDS, GIFTS, type Gifts, NO_GIFTS } from './gifts.ts'
import { STARTING_HACKSILVER, WEAPON_PRICES } from './hacksilver.ts'
import { sheetOf } from './hero.fixture.ts'
import {
  buyComfort,
  buyGift,
  buyUnlock,
  comfortPriceOf,
  creditFloor,
  earnedIn,
  giftPriceOf,
  NEW_PROFILE,
  openGates,
  type Profile,
  startFrom,
  unlockPriceOf,
} from './profile.ts'
import { choicesOf, climb, enterRoom, isAtGate, placePoints, type Run, startRun } from './run.ts'
import { offersAt, redrawCostOf, redrawOffers } from './shop.ts'
import type { HeroSheet } from './state.ts'
import { statsOf } from './stats.ts'
import { UNLOCK_IDS, UNLOCKS, type UnlockId, weaponsOf } from './unlocks.ts'

const SWORD = { class: 'berserker', weapon: 'sword', worn: [] } as const
const RICH: Profile = { ...NEW_PROFILE, ashes: 100_000 }
const ALL_GIFTS = Object.fromEntries(GIFT_IDS.map((id) => [id, GIFTS[id].prices.length])) as Gifts

const on = (floor: number, run = startRun(1, ROOMS, SWORD)): Run => ({ ...run, floor })

describe('ashes', () => {
  it('grow with floors, bosses giving more than all the floors of their stretch', () => {
    for (let floor = 2; floor <= FLOORS; floor++) if (!isBossFloor(floor - 1)) expect(ashesOn(floor)).toBeGreaterThan(ashesOn(floor - 1))
    const others = Array.from({ length: 9 }, (_, i) => ashesOn(i + 1)).reduce((a, b) => a + b)
    expect(ashesOn(10)).toBeGreaterThan(others)
    expect(ashesOn(20)).toBeGreaterThan(ashesOn(10))
  })

  it('are credited once for each floor of a run, however often its last room is won', () => {
    const once = creditFloor(NEW_PROFILE, on(1))
    expect(once.ashes).toBe(ashesOn(1))
    expect(creditFloor(JSON.parse(JSON.stringify(once)), on(1))).toEqual(once)
    const twice = creditFloor(once, on(2))
    expect(twice.ashes).toBe(ashesOn(1) + ashesOn(2))
    expect(creditFloor(twice, on(1))).toBe(twice)
  })

  it('are told for the current run only', () => {
    const first = creditFloor(creditFloor(NEW_PROFILE, on(1)), on(2))
    expect(earnedIn(first, on(3))).toBe(ashesOn(1) + ashesOn(2))
    const other = startRun(2, ROOMS, SWORD)
    expect(earnedIn(first, other)).toBe(0)
    const second = creditFloor(first, other)
    expect(earnedIn(second, other)).toBe(ashesOn(1))
    expect(second.ashes).toBe(2 * ashesOn(1) + ashesOn(2))
  })
})

describe('gifts', () => {
  it('are bought by steps, until none is left', () => {
    for (const id of GIFT_IDS) {
      let profile = RICH
      for (const price of GIFTS[id].prices) {
        expect(giftPriceOf(profile, id)).toBe(price)
        const next = buyGift(profile, id)
        expect(next).toMatchObject({ ashes: profile.ashes - price, gifts: { [id]: profile.gifts[id] + 1 } })
        profile = next
      }
      expect(giftPriceOf(profile, id)).toBeNull()
      expect(() => buyGift(profile, id)).toThrow()
      expect(() => buyGift({ ...NEW_PROFILE, ashes: GIFTS[id].prices[0] - 1 }, id)).toThrow()
    }
  })

  it('are given to every later hero, whatever their class', () => {
    for (const name of CLASS_NAMES) {
      const [weapon] = CLASSES[name].weapons
      const { heroes } = startRun(1, ROOMS, { class: name, weapon, worn: [] }, { gifts: ALL_GIFTS })
      const plain = startRun(1, ROOMS, { class: name, weapon, worn: [] }).heroes[0]!
      expect(pointsIn(heroes[0]!.attributes)).toBe(pointsIn(plain.attributes) + 4)
      expect(statsOf(heroes[0]!)).toMatchObject({ dashes: 2, revives: 1 })
      expect(heroes[0]!.health).toBe(statsOf(heroes[0]!).maxHealth)
      expect(heroes[0]!.health).toBeGreaterThan(plain.health)
    }
  })

  // What a hero deals times what they can take, a revival counting as more health.
  const powerOf = (sheet: HeroSheet): number => {
    const { damage, haste, critical, criticalDamage, special, recharge, radius, maxHealth, revives, taken } = statsOf(sheet)
    const attack = damage * haste * (1 + critical * (criticalDamage - 1))
    const cast = ((special * radius) / recharge) * (1 + critical * (criticalDamage - 1))
    return (attack * 0.7 + cast * 0.3) * ((maxHealth * (1 + revives * 0.4)) / taken)
  }

  it('at most double the power of a hero all together', () => {
    for (const name of CLASS_NAMES)
      for (const weapon of weaponsOf(name, UNLOCK_IDS)) {
        const plain = sheetOf({ class: name, weapon, attributes: CLASSES[name].attributes })
        const [gifted] = startRun(1, ROOMS, { class: name, weapon, worn: [] }, { gifts: ALL_GIFTS, unlocks: UNLOCK_IDS }).heroes
        const gain = powerOf(gifted!) / powerOf(plain)
        expect(gain, `${name} ${weapon}`).toBeLessThan(2)
        expect(gain, `${name} ${weapon}`).toBeGreaterThan(1.5)
      }
  })
})

describe('comforts', () => {
  it('are bought by steps, until none is left', () => {
    for (const id of COMFORT_IDS) {
      let profile = RICH
      for (let price = comfortPriceOf(profile, id); price !== null; price = comfortPriceOf(profile, id)) {
        const next = buyComfort(profile, id)
        expect(next.ashes).toBe(profile.ashes - price)
        profile = next
      }
      expect(() => buyComfort(profile, id)).toThrow()
    }
  })

  it('add to the hacksilver of the start', () => {
    const { hacksilver } = startRun(1, ROOMS, SWORD, startFrom(buyComfort(RICH, 'hacksilver')))
    expect(hacksilver).toBe(STARTING_HACKSILVER + HACKSILVER_STEP - WEAPON_PRICES.sword)
  })

  it('give free draws at each halt, before the first one paid for at the usual price', () => {
    const halted = (freeRedraws: number): Run => ({
      ...startRun(1, ROOMS, SWORD, { freeRedraws }),
      halt: { points: 0, offers: [], redraws: 0 },
    })
    const free = redrawOffers(halted(1))
    expect(redrawCostOf(halted(1))).toBe(0)
    expect(free.hacksilver).toBe(halted(1).hacksilver)
    expect(redrawCostOf(free)).toBe(redrawCostOf(halted(0)))
  })
})

describe('unlocks', () => {
  const open = (id: UnlockId) => buyUnlock(RICH, id)

  it('are bought once', () => {
    for (const id of UNLOCK_IDS) {
      expect(open(id)).toMatchObject({ ashes: RICH.ashes - UNLOCKS[id].price, unlocks: [id] })
      expect(unlockPriceOf(open(id), id)).toBeNull()
      expect(() => buyUnlock(open(id), id)).toThrow()
    }
  })

  it('open the spear to all but the völva, and the daggers to her', () => {
    const start = (name: 'berserker' | 'scout' | 'hunter' | 'volva', weapon: 'spear' | 'daggers', unlocks: UnlockId[]) => () =>
      startRun(1, ROOMS, { class: name, weapon, worn: [] }, { unlocks }).heroes[0]!.weapon
    for (const name of ['berserker', 'scout', 'hunter'] as const) {
      expect(start(name, 'spear', [])).toThrow()
      expect(start(name, 'spear', ['spear'])()).toBe('spear')
    }
    expect(start('volva', 'daggers', [])).toThrow()
    expect(start('volva', 'daggers', ['volva-daggers'])()).toBe('daggers')
    expect(start('volva', 'spear', UNLOCK_IDS as UnlockId[])).toThrow()
  })

  // All that a run may show, over many halts and rooms.
  const shownWith = (unlocks: UnlockId[]) => {
    const shown = new Set<string>()
    for (const name of CLASS_NAMES)
      for (let seed = 0; seed < 150; seed++) {
        const run: Run = {
          ...startRun(seed, ROOMS, { class: name, weapon: CLASSES[name].weapons[0], worn: [] }, { unlocks }),
          floor: 9,
          reward: 'item',
        }
        for (const id of choicesOf(run)) shown.add(id)
        for (const offer of offersAt(run, 0, run.heroes[0]!)) {
          for (const id of offer.piece.effects) shown.add(id)
          if (offer.slot === 'weapon') shown.add(`${name} ${offer.weapon}`)
        }
      }
    return shown
  }
  const namesOf = (id: UnlockId): string[] => {
    const unlock = UNLOCKS[id]
    if (unlock.kind === 'weapon') return unlock.classes.map((name) => `${name} ${unlock.weapon}`)
    return [unlock.kind === 'effect' ? unlock.effect : unlock.item]
  }

  it('never show up in a run while locked, and do once open', () => {
    const [locked, all] = [shownWith([]), shownWith([...UNLOCK_IDS])]
    for (const id of UNLOCK_IDS)
      for (const name of namesOf(id)) {
        expect(locked, name).not.toContain(name)
        expect(all, name).toContain(name)
      }
    expect(shownWith(['double'])).toEqual(new Set([...locked, 'double']))
  })
})

describe('gates', () => {
  it('open for good once the boss before is beaten', () => {
    expect(creditFloor(NEW_PROFILE, on(9)).gate).toBe(1)
    const beaten = creditFloor(NEW_PROFILE, on(10))
    expect(beaten.gate).toBe(2)
    expect(creditFloor(beaten, on(10, startRun(2, ROOMS, SWORD))).gate).toBe(2)
    expect(creditFloor(NEW_PROFILE, on(100)).gate).toBe(10)
  })

  it('lead to every stretch whose boss before is beaten', () => {
    expect(openGates(NEW_PROFILE)).toEqual([1])
    expect(openGates(creditFloor(NEW_PROFILE, on(10)))).toEqual([1, 2])
    expect(openGates({ ...NEW_PROFILE, gate: 10 })).toHaveLength(10)
  })

  const third = () => startRun(5, ROOMS, SWORD, startFrom({ ...NEW_PROFILE, gate: 3 }, 3))

  it('start with a halt that gives 20 points and more hacksilver for each stretch skipped, in a wider shop', () => {
    const run = third()
    expect(isAtGate(run)).toBe(true)
    expect(run).toMatchObject({ floor: 20, rooms: [], halt: { points: 40 } })
    expect(run.halt!.offers).toHaveLength(WIDE_OFFERS)
    expect(redrawOffers(run).halt!.offers).toHaveLength(WIDE_OFFERS)
    expect(run.hacksilver).toBe(STARTING_HACKSILVER - WEAPON_PRICES.sword + gateHacksilver(3))
    expect(gateHacksilver(1)).toBe(0)
    expect(isAtGate(startRun(5, ROOMS, SWORD))).toBe(false)
  })

  it('lead to the first floor of their stretch', () => {
    const run = climb(placePoints(third(), { ...NO_POINTS, strength: 40 }), ROOMS)
    expect(run).toMatchObject({ floor: 21, halt: null, reward: 'hacksilver' })
    const room = compileRoom(ROOMS.find(({ id }) => id === run.rooms[0])!)
    expect(enterRoom(run, room).fight.floor).toBe(21)
  })

  it('give no ashes for the floors skipped', () => {
    expect(creditFloor(NEW_PROFILE, on(21, third())).ashes).toBe(ashesOn(21))
  })

  it('leave a hero without gifts as they were', () => {
    expect(third().heroes[0]).toEqual(startRun(5, ROOMS, SWORD, { gifts: NO_GIFTS }).heroes[0])
  })
})
