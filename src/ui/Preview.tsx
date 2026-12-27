import type { PreviewName } from '../game/previews.ts'
import { usePreview } from './usePreview.ts'

interface Props {
  name: PreviewName
  size?: 'm' | 'l'
  // For what is not worn.
  isFaded?: boolean
}

// Always beside the name of what it shows.
export const Preview = ({ name, size = 'm', isFaded = false }: Props) => {
  const picture = usePreview(name)
  return <span className={`preview ${size} ${isFaded ? 'faded' : ''}`}>{picture && <img src={picture} alt="" draggable={false} />}</span>
}
