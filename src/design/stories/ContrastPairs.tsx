import { useEffect, useState } from 'react'
import { CONTRAST_PAIRS, contrastOf } from '../foundations/contrast.ts'
import { Badge, Grid } from '../index.ts'
import styles from './Page.module.css'

const colorOf = (token: string) => getComputedStyle(document.documentElement).getPropertyValue(token).trim()

export const ContrastPairs = () => {
  const [ratios, setRatios] = useState<number[]>([])
  useEffect(() => setRatios(CONTRAST_PAIRS.map(({ text, surface }) => contrastOf(colorOf(text), colorOf(surface)))), [])
  return (
    <Grid min={300}>
      {CONTRAST_PAIRS.map(({ text, surface, minimum }, i) => (
        <div key={i} className={styles.pair} style={{ color: `var(${text})`, background: `var(${surface})` }}>
          <span>
            <code>{text}</code>
            <code>{surface}</code>
          </span>
          <Badge tone={(ratios[i] ?? 0) >= minimum ? 'success' : 'error'}>{ratios[i]?.toFixed(1)} : 1</Badge>
        </div>
      ))}
    </Grid>
  )
}
