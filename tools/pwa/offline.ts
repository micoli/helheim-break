import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import type { Plugin } from 'vite'
import { USED_MODELS } from '../../src/game/usedModels.ts'

const WORKER = resolve(import.meta.dirname, 'worker.js')

// Models made ahead of the ticket that will show them would only make the download longer.
export const isNeeded = (file: string): boolean => {
  const model = /^models\/(.+)\.glb$/.exec(file)?.[1]
  return model === undefined || USED_MODELS.has(model)
}

export const workerOf = (source: string, files: { name: string; content: Uint8Array | string }[]): string => {
  const hash = createHash('sha256').update(source)
  for (const { name, content } of files) hash.update(name).update(content)
  const names = files.map(({ name }) => name)
  return source.replace("'__VERSION__'", `'${hash.digest('hex').slice(0, 12)}'`).replace("'__FILES__'", JSON.stringify(names))
}

// Builds the worker that keeps the whole game for when there is no network.
export const offline = (): Plugin => {
  let out = ''
  return {
    name: 'offline',
    apply: 'build',
    configResolved({ root, build }) {
      out = resolve(root, build.outDir)
    },
    closeBundle() {
      const files = readdirSync(out, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => relative(out, join(entry.parentPath, entry.name)).split(sep).join('/'))
        .filter((name) => name !== 'sw.js' && isNeeded(name))
        .sort()
        .map((name) => ({ name, content: readFileSync(join(out, name)) }))
      writeFileSync(join(out, 'sw.js'), workerOf(readFileSync(WORKER, 'utf8'), files))
    },
  }
}
