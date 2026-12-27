import { createRoot } from 'react-dom/client'
import { App } from './ui/App.tsx'
import './ui/index.css'
import { goOffline } from './ui/offline.ts'

createRoot(document.getElementById('root')!).render(<App />)
goOffline()
