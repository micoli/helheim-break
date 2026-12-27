import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { USED_MODELS } from '../../src/game/usedModels.ts'
import { isNeeded, workerOf } from './offline.ts'

const PUBLIC = resolve(import.meta.dirname, '../../public')
const source = readFileSync(resolve(import.meta.dirname, 'worker.js'), 'utf8')

describe('the game without a network', () => {
  it('keeps every model it may load, and no other', () => {
    for (const model of USED_MODELS) {
      expect(existsSync(resolve(PUBLIC, `models/${model}.glb`)), model).toBe(true)
      expect(isNeeded(`models/${model}.glb`)).toBe(true)
    }
    expect(isNeeded('models/unmade.glb')).toBe(false)
    expect(isNeeded('index.html')).toBe(true)
  })

  it('has a new version as soon as a file changes', () => {
    const before = workerOf(source, [{ name: 'index.html', content: 'a' }])
    expect(before).toContain('["index.html"]')
    expect(before).not.toContain('__')
    expect(workerOf(source, [{ name: 'index.html', content: 'a' }])).toBe(before)
    expect(workerOf(source, [{ name: 'index.html', content: 'b' }])).not.toBe(before)
  })

  it('keeps the files of the version before as long as another tab may ask for them', async () => {
    const scope = 'https://example.test/game/'
    const activate = async (urls: string[]) => {
      const names = new Set(['helheim-break-old', 'another-game'])
      const handlers = new Map<string, (event: unknown) => void>()
      const self = {
        registration: { scope },
        clients: { matchAll: async () => urls.map((url) => ({ url })), claim: async () => {} },
        addEventListener: (type: string, handler: (event: unknown) => void) => handlers.set(type, handler),
      }
      const caches = { keys: async () => [...names], delete: async (name: string) => names.delete(name) }
      runInNewContext(workerOf(source, []), { self, caches })
      let done: unknown
      handlers.get('activate')!({ waitUntil: (work: unknown) => (done = work) })
      await done
      return [...names]
    }
    expect(await activate([scope, `${scope}?try`])).toEqual(['helheim-break-old', 'another-game'])
    expect(await activate([scope, 'https://example.test/other/'])).toEqual(['another-game'])
  })

  it('has every icon its manifest names', () => {
    const { icons } = JSON.parse(readFileSync(resolve(PUBLIC, 'manifest.webmanifest'), 'utf8'))
    for (const { src } of icons) expect(existsSync(resolve(PUBLIC, src)), src).toBe(true)
  })
})
