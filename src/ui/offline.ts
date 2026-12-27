// Keeps the game on the device. A new version, fetched during a visit, takes over at the start of the next one.
export const goOffline = async (): Promise<void> => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  try {
    const { serviceWorker } = navigator
    const { waiting } = await serviceWorker.register('./sw.js')
    if (!waiting || !serviceWorker.controller) return
    serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
    waiting.postMessage('activate')
  } catch {}
}
