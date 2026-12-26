import { describe, expect, it } from 'vitest'
import { pagesAround } from './pages.ts'

describe('pagesAround', () => {
  it('shows every page when there are few', () => {
    expect(pagesAround(2, 4)).toEqual([1, 2, 3, 4])
    expect(pagesAround(1, 0)).toEqual([])
  })

  it('leaves out the pages far from the current one', () => {
    expect(pagesAround(1, 12)).toEqual([1, 2, 3, null, 12])
    expect(pagesAround(6, 12)).toEqual([1, null, 6, null, 12])
    expect(pagesAround(12, 12)).toEqual([1, null, 10, 11, 12])
  })

  it('always shows the current page', () => {
    for (let page = 1; page <= 12; page++) expect(pagesAround(page, 12)).toContain(page)
  })
})
