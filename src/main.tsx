import '@fontsource/shantell-sans/400.css'
import '@fontsource/shantell-sans/600.css'
import './styles.css'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { applyFavicon } from './art/favicon'
import { applyThemeVariables } from './config/theme'

gsap.registerPlugin(useGSAP, SplitText)
applyThemeVariables()
applyFavicon()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
