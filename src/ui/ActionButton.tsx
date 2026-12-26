import { useEffect } from 'react'
import type { Button, Controls } from '../game/controls.ts'
import { T } from '../i18n/texts.ts'

interface Props {
  button: Button
  icon: string
  // From 0 to 1, when it can be used.
  charge: number
  controls: Controls
}

export const ActionButton = ({ button, icon, charge, controls }: Props) => {
  // The finger may still be down when a menu takes the button away.
  useEffect(() => () => controls.letGo(button), [button, controls])
  return (
    <button
      data-keep-clear
      className={`action ${button} ${charge < 1 ? 'empty' : ''}`}
      aria-label={T[button]}
      style={{ '--charge': `${charge * 360}deg` } as React.CSSProperties}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        controls.press(button)
      }}
      onPointerUp={() => controls.letGo(button)}
      onPointerCancel={() => controls.letGo(button)}
      onContextMenu={(event) => event.preventDefault()}
    >
      {icon}
    </button>
  )
}
