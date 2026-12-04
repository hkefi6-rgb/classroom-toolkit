import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Conditionally load polyfills only when native browser support is missing
if (typeof HTMLInputElement !== 'undefined' && !('switch' in HTMLInputElement.prototype)) {
  void import('input-switch-polyfill').catch(() => {})
}

if (typeof HTMLElement !== 'undefined' && !Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
  void import('@microsoft/focusgroup-polyfill')
    .then(({ polyfillBodyAndObserve }) => {
      polyfillBodyAndObserve()
    })
    .catch(() => {})
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
