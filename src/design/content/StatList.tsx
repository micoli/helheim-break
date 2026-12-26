import styles from './StatList.module.css'

interface Stat {
  label: string
  value: string | number
}

export const StatList = ({ stats }: { stats: Stat[] }) => (
  <dl className={styles.stats}>
    {stats.map(({ label, value }) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
)
