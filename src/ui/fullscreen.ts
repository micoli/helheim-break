// On phones only, and silently refused where it is not supported, such as on iPhones.
export const goFullscreen = (): void => {
  if (!matchMedia('(pointer: coarse)').matches || document.fullscreenElement) return
  document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})
}
