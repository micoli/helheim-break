import { CORNERS, type FrameName, type FrameSize } from './frames.ts'
import styles from './Ornament.module.css'

interface Props {
  frame: FrameName
  size?: FrameSize
}

// Goes inside any element that has the `host` class: fills it and draws its outline, behind the content.
export const Ornament = ({ frame, size = 'm' }: Props) => (
  <span className={styles.ornament} data-frame={frame} data-size={size} aria-hidden>
    <span className={styles.fill} />
    <span className={styles.lines} />
    {(frame === 'gem' || frame === 'hexagon') &&
      ['left', 'right'].map((side) => (
        <span key={side} className={styles.end} data-side={side}>
          <svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden>
            <path d={frame === 'gem' ? 'M20 0L0 50L20 100M28 9L9 50L28 91' : 'M20 0L0 50L20 100'} />
          </svg>
          {frame === 'gem' && <i />}
        </span>
      ))}
    {frame !== 'gem' &&
      frame !== 'plain' &&
      frame !== 'notch' &&
      frame !== 'hexagon' &&
      (['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
        <svg key={corner} className={styles.corner} data-corner={corner} viewBox="0 0 40 40" aria-hidden>
          <path d={CORNERS[frame][corner === 'tl' || corner === 'br' ? 'main' : 'other']} />
        </svg>
      ))}
    {frame === 'notch' &&
      ['top', 'bottom'].map((side) => (
        <svg key={side} className={styles.middle} data-side={side} viewBox="0 0 40 20" aria-hidden>
          <path d="M2 0L20 17L38 0" />
          <path className={styles.solid} d="M10 0H30L20 9.5Z" />
        </svg>
      ))}
  </span>
)
