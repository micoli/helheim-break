import styles from './Transcript.module.css'

interface Line {
  time: string
  speaker: string
  text: string
}

interface Props {
  title: string
  lines: Line[]
}

export const Transcript = ({ title, lines }: Props) => (
  <section className={styles.transcript} aria-label={title}>
    <strong>{title}</strong>
    <ol>
      {lines.map(({ time, speaker, text }, i) => (
        <li key={i}>
          <time>{time}</time>
          <div>
            <b>{speaker}</b>
            <p>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
)
