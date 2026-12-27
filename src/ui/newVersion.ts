let ready: ServiceWorker | null = null
let postponed: ServiceWorker | null = null
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((listener) => listener())

const announce = (worker: ServiceWorker): void => {
  ready = worker
  tell()
}

const follow = (worker: ServiceWorker | null): void =>
  worker?.addEventListener('statechange', () => worker.state === 'installed' && announce(worker))

// The first worker ever installed is no new version: the page already runs what it holds.
export const watchNewVersion = (registration: ServiceWorkerRegistration): void => {
  if (registration.waiting) announce(registration.waiting)
  if (registration.active) follow(registration.installing)
  registration.addEventListener('updatefound', () => registration.active && follow(registration.installing))
}

export const subscribeToNewVersion = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const isNewVersionReady = (): boolean => ready !== null && ready !== postponed

// Until the next version.
export const postponeNewVersion = (): void => {
  postponed = ready
  tell()
}

export const activate = (worker: ServiceWorker): void => {
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
  worker.postMessage('activate')
}

// Another tab may have activated it already.
export const loadNewVersion = (): void => {
  if (ready?.state === 'installed') return activate(ready)
  location.reload()
}
