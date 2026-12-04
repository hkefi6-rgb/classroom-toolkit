import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

beforeEach(() => {
  localStorage.clear()
  document.documentElement.lang = 'ar'
  document.documentElement.dir = 'rtl'

  let meta = document.querySelector('meta[name="color-scheme"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'color-scheme')
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', 'light dark')
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '')
    Object.defineProperty(this, 'open', { value: true, configurable: true })
  }

  HTMLDialogElement.prototype.close = function close(returnValue?: string) {
    if (returnValue !== undefined) {
      this.returnValue = returnValue
    }
    this.removeAttribute('open')
    Object.defineProperty(this, 'open', { value: false, configurable: true })
    this.dispatchEvent(new Event('close'))
  }
}

if (typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  })
}
