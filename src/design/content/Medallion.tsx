import styles from './Medallion.module.css'

interface Props {
  value: number
  label: string
}

export const Medallion = ({ value, label }: Props) => (
  <div className={styles.medallion}>
    <strong>
      <span>{value}</span>
    </strong>
    {label}
  </div>
)
