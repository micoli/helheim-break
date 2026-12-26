const MOST = 5

// At most five entries, to fit the narrowest phone. `null` stands for the pages left out.
export const pagesAround = (page: number, pages: number): (number | null)[] => {
  if (pages <= MOST) return Array.from({ length: pages }, (_, i) => i + 1)
  if (page <= 3) return [1, 2, 3, null, pages]
  if (page >= pages - 2) return [1, null, pages - 2, pages - 1, pages]
  return [1, null, page, null, pages]
}
