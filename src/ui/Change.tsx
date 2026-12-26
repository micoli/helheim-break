interface Props {
  before: string
  after: string
}

export const Change = ({ before, after }: Props) => {
  if (before === after) return before
  return (
    <>
      {before} → <b className="changed">{after}</b>
    </>
  )
}
