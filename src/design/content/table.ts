export interface Order {
  column: string
  descending: boolean
}

type Value = string | number

interface Readable<Row> {
  id: string
  value: (row: Row) => Value
}

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

const compare = (a: Value, b: Value) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b)))

export const arrange = <Row>(rows: readonly Row[], columns: readonly Readable<Row>[], filter: string, order: Order | null): Row[] => {
  const wanted = plain(filter.trim())
  const kept = rows.filter((row) => columns.some(({ value }) => plain(String(value(row))).includes(wanted)))
  const column = columns.find(({ id }) => id === order?.column)
  if (!order || !column) return kept
  const sign = order.descending ? -1 : 1
  return kept.sort((a, b) => sign * compare(column.value(a), column.value(b)))
}

// Ascending, then descending, then as given.
export const nextOrder = (order: Order | null, column: string): Order | null => {
  if (order?.column !== column) return { column, descending: false }
  return order.descending ? null : { column, descending: true }
}
