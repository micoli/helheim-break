import { type ReactNode, useState } from 'react'
import { SearchInput } from '../forms/SearchInput.tsx'
import { Icon } from '../foundations/Icon.tsx'
import styles from './DataTable.module.css'
import { arrange, nextOrder, type Order } from './table.ts'

interface Column<Row> {
  id: string
  header: string
  // Used to sort, to filter and, without `render`, to show.
  value: (row: Row) => string | number
  render?: (row: Row) => ReactNode
}

interface Props<Row> {
  caption: string
  columns: Column<Row>[]
  rows: Row[]
  idOf: (row: Row) => string
  filterLabel: string
  clearLabel: string
  emptyText: string
}

export const DataTable = <Row,>({ caption, columns, rows, idOf, filterLabel, clearLabel, emptyText }: Props<Row>) => {
  const [filter, setFilter] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const shown = arrange(rows, columns, filter, order)

  const sortOf = (id: string) => {
    if (order?.column !== id) return undefined
    return order.descending ? 'descending' : 'ascending'
  }

  return (
    <div className={styles.block}>
      <SearchInput value={filter} onChange={setFilter} clearLabel={clearLabel} aria-label={filterLabel} placeholder={filterLabel} />
      <section className={styles.scroll} aria-label={caption} tabIndex={0}>
        <table className={styles.table}>
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map(({ id, header }) => (
                <th key={id} scope="col" aria-sort={sortOf(id)}>
                  <button type="button" onClick={() => setOrder(nextOrder(order, id))}>
                    {header}
                    <Icon name={{ none: 'sort', ascending: 'up', descending: 'down' }[sortOf(id) ?? 'none'] as 'sort'} size="s" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={idOf(row)}>
                {columns.map(({ id, value, render }) => (
                  <td key={id} data-number={typeof value(row) === 'number' || undefined}>
                    {render ? render(row) : value(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className={styles.empty} role="status">
        {shown.length === 0 && emptyText}
      </p>
    </div>
  )
}
