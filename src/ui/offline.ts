import { activate, watchNewVersion } from './newVersion.ts'

const CHECK_EVERY = 10 * 60 * 1000

const keepChecking = (registration: ServiceWorkerRegistration): void => {
  const check = () => {
    if (document.visibilityState !== 'visible') return
    registration.update().catch(() => undefined)
  }
  setInterval(check, CHECK_EVERY)
  document.addEventListener('visibilitychange', check)
}

// Keeps the game on the device. A new version, fetched while the game is open, takes over at the next start, or earlier from the title screen.
export const goOffline = async (): Promise<void> => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  try {
    const registration = await navigator.serviceWorker.register('./sw.js')
    if (registration.waiting && navigator.serviceWorker.controller) return activate(registration.waiting)
    watchNewVersion(registration)
    keepChecking(registration)
  } catch {}
}
