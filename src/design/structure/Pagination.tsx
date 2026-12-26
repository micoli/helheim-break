import { IconButton } from '../forms/IconButton.tsx'
import styles from './Pagination.module.css'
import { pagesAround } from './pages.ts'

interface Props {
  label: string
  previousLabel: string
  nextLabel: string
  page: number
  pages: number
  onChange: (page: number) => void
}

export const Pagination = ({ label, previousLabel, nextLabel, page, pages, onChange }: Props) => (
  <nav className={styles.pagination} aria-label={label}>
    <IconButton icon="left" label={previousLabel} disabled={page <= 1} onClick={() => onChange(page - 1)} />
    <ol className={styles.pages}>
      {pagesAround(page, pages).map((each, i) => (
        <li key={i}>
          {each === null ? (
            <span className={styles.gap}>…</span>
          ) : (
            <button className={styles.page} aria-current={each === page ? 'page' : undefined} onClick={() => onChange(each)}>
              <span>{each}</span>
            </button>
          )}
        </li>
      ))}
    </ol>
    <IconButton icon="right" label={nextLabel} disabled={page >= pages} onClick={() => onChange(page + 1)} />
  </nav>
)
