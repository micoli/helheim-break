// On phones only, and silently refused where it is not supported, such as on iPhones.
export const goFullscreen = (): void => {
  if (!matchMedia('(pointer: coarse)').matches || document.fullscreenElement) return
  const orientation = screen.orientation as ScreenOrientation & { lock?: (to: string) => Promise<void> }
  document.documentElement
    .requestFullscreen?.({ navigationUI: 'hide' })
    .then(() => orientation.lock?.('landscape'))
    .catch(() => {})
}
