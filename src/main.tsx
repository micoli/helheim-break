import './monitoring/instrument.ts'
import * as Sentry from '@sentry/react'
import { createRoot } from 'react-dom/client'
import { App } from './ui/App.tsx'
import './ui/index.css'
import { goOffline } from './ui/offline.ts'

createRoot(document.getElementById('root')!, {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(<App />)
goOffline()
