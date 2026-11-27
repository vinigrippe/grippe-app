import '@fontsource/shantell-sans/400.css'
import '@fontsource/shantell-sans/600.css'
import './styles.css'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { applyThemeVariables } from './config/theme'

gsap.registerPlugin(useGSAP, SplitText)
applyThemeVariables()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
