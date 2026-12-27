import { beforeEach, expect, it, vi } from 'vitest'

class Worker extends EventTarget {
  state = 'installing'
  postMessage = vi.fn()
  become(state: string) {
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }
}

class Registration extends EventTarget {
  active: Worker | null = null
  waiting: Worker | null = null
  installing: Worker | null = null
  find() {
    this.installing = new Worker()
    this.dispatchEvent(new Event('updatefound'))
    return this.installing
  }
}

const reload = vi.fn()
const container = new EventTarget()

const watch = async (registration: Registration) => {
  const version = await import('./newVersion.ts')
  version.watchNewVersion(registration as unknown as ServiceWorkerRegistration)
  return version
}

const installed = () => Object.assign(new Registration(), { active: new Worker() })

beforeEach(() => {
  vi.resetModules()
  reload.mockClear()
  vi.stubGlobal('location', { reload })
  vi.stubGlobal('navigator', { serviceWorker: container })
})

it('says nothing of the first install', async () => {
  const registration = new Registration()
  const { isNewVersionReady } = await watch(registration)
  registration.find().become('installed')
  expect(isNewVersionReady()).toBe(false)
})

it('announces a new version once it is fetched, and again after a later one when postponed', async () => {
  const registration = installed()
  const { isNewVersionReady, postponeNewVersion } = await watch(registration)
  const worker = registration.find()
  expect(isNewVersionReady()).toBe(false)
  worker.become('installed')
  expect(isNewVersionReady()).toBe(true)
  postponeNewVersion()
  expect(isNewVersionReady()).toBe(false)
  registration.find().become('installed')
  expect(isNewVersionReady()).toBe(true)
})

it('reloads once the new version has taken over', async () => {
  const registration = installed()
  const { loadNewVersion } = await watch(registration)
  const worker = registration.find()
  worker.become('installed')
  loadNewVersion()
  expect(worker.postMessage).toHaveBeenCalledWith('activate')
  expect(reload).not.toHaveBeenCalled()
  container.dispatchEvent(new Event('controllerchange'))
  expect(reload).toHaveBeenCalledOnce()
})

it('only reloads when another tab has activated it', async () => {
  const registration = installed()
  const { loadNewVersion } = await watch(registration)
  const worker = registration.find()
  worker.become('installed')
  worker.become('activated')
  loadNewVersion()
  expect(worker.postMessage).not.toHaveBeenCalled()
  expect(reload).toHaveBeenCalledOnce()
})
