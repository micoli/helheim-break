import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { roomServer } from './tools/dev/roomServer.ts'
import { offline } from './tools/pwa/offline.ts'

export default defineConfig({
  base: './',
  plugins: [react(), roomServer(), offline()],
  test: { include: ['src/**/*.test.ts', 'tools/**/*.test.ts'] },
})
