interface Props {
  className: string
  share: number
  label?: string
}

export const Bar = ({ className, share, label }: Props) => (
  <div className={`bar ${className}`}>
    <i style={{ transform: `scaleX(${Math.max(0, Math.min(1, share))})` }} />
    <b style={{ transform: `scaleX(${Math.max(0, Math.min(1, share))})` }} />
    {label && <span>{label}</span>}
  </div>
)
