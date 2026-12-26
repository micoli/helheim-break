import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { roomServer } from './tools/dev/roomServer.ts'

export default defineConfig({
  base: './',
  plugins: [react(), roomServer()],
  test: { include: ['src/**/*.test.ts', 'tools/**/*.test.ts'] },
})
