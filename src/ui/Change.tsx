interface Props {
  before: string
  after: string
  isWorse?: boolean
}

export const Change = ({ before, after, isWorse = false }: Props) => {
  if (before === after) return before
  return (
    <>
      {before} → <b className={isWorse ? 'worsened' : 'changed'}>{after}</b>
    </>
  )
}
