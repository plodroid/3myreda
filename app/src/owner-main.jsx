// Entry for the Android owner app (Capacitor). Only the owner tools, full screen.
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { StoreProvider } from './store.jsx'
import Owner from './Owner.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StoreProvider>
    <MotionConfig reducedMotion="user">
      <main className="app-main"><Owner standalone /></main>
    </MotionConfig>
  </StoreProvider>,
)
