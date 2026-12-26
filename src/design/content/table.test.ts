import { describe, expect, it } from 'vitest'
import { arrange, nextOrder } from './table.ts'

const rows = [
  { name: 'Épée', damage: 9 },
  { name: 'Hache', damage: 24 },
  { name: 'Marteau', damage: 100 },
]
const columns = [
  { id: 'name', value: (row: (typeof rows)[number]) => row.name },
  { id: 'damage', value: (row: (typeof rows)[number]) => row.damage },
]
const names = (filter: string, order: Parameters<typeof arrange>[3]) => arrange(rows, columns, filter, order).map(({ name }) => name)

describe('arrange', () => {
  it('filters whatever the accents and case', () => {
    expect(names('EPEE', null)).toEqual(['Épée'])
    expect(names('24', null)).toEqual(['Hache'])
    expect(names('arc', null)).toEqual([])
  })

  it('sorts numbers as numbers', () => {
    expect(names('', { column: 'damage', descending: true })).toEqual(['Marteau', 'Hache', 'Épée'])
  })

  it('leaves the given rows alone', () => {
    names('', { column: 'damage', descending: true })
    expect(rows[0]!.name).toBe('Épée')
  })
})

describe('nextOrder', () => {
  it('goes from ascending to descending to none', () => {
    const ascending = nextOrder(null, 'name')
    const descending = nextOrder(ascending, 'name')
    expect(ascending).toEqual({ column: 'name', descending: false })
    expect(descending).toEqual({ column: 'name', descending: true })
    expect(nextOrder(descending, 'name')).toBeNull()
    expect(nextOrder(descending, 'damage')).toEqual({ column: 'damage', descending: false })
  })
})
