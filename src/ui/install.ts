// Not in the types of TypeScript: only some browsers have it.
interface InstallPrompt extends Event {
  prompt: () => Promise<unknown>
}

const DISMISSED = 'helheim-break.install-dismissed'

const isDismissed = (): boolean => {
  try {
    return localStorage.getItem(DISMISSED) !== null
  } catch {
    return false
  }
}

// Read once, at the start: a page made full screen later on looks the same as an installed one.
const isInstalled =
  matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches ||
  ('standalone' in navigator && navigator.standalone === true)

// An iPad says it is a Mac.
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

// Either the browser can ask, or the player has to go through its menu; null when there is nothing to invite to.
export type InstallWay = 'prompt' | 'menu' | null

let prompt: InstallPrompt | null = null
let isRefused = isDismissed()
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((listener) => listener())

addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  prompt = event as InstallPrompt
  tell()
})
addEventListener('appinstalled', () => {
  prompt = null
  tell()
})

export const subscribeToInstall = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const installWay = (): InstallWay => {
  if (isInstalled || isRefused) return null
  if (prompt) return 'prompt'
  return isApple ? 'menu' : null
}

// A prompt only serves once.
export const install = async (): Promise<void> => {
  const asked = prompt
  prompt = null
  await asked?.prompt()
  tell()
}

export const dismissInstall = (): void => {
  isRefused = true
  try {
    localStorage.setItem(DISMISSED, 'yes')
  } catch {}
  tell()
}
