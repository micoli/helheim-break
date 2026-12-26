import styles from './Breadcrumb.module.css'

interface Crumb {
  label: string
  href?: string
}

interface Props {
  label: string
  // From the root to the current place, which has no link.
  crumbs: Crumb[]
}

export const Breadcrumb = ({ label, crumbs }: Props) => (
  <nav aria-label={label}>
    <ol className={styles.crumbs}>
      {crumbs.map(({ label, href }) => (
        <li key={label}>{href ? <a href={href}>{label}</a> : <span aria-current="page">{label}</span>}</li>
      ))}
    </ol>
  </nav>
)
