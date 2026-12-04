import { describe, expect, it } from 'vitest'
import {
  COLOR_SCHEME_STORAGE_KEY,
  applyColorSchemeMeta,
  computeNextSchemeStorage,
  getRenderedScheme,
  getStoredScheme,
} from '../lib/theme'

describe('theme state & Modern Web Guidance toggle rules', () => {
  it('resolves rendered scheme from stored override or system preference', () => {
    expect(getRenderedScheme(null, false)).toBe('light')
    expect(getRenderedScheme(null, true)).toBe('dark')
    expect(getRenderedScheme('dark', false)).toBe('dark')
    expect(getRenderedScheme('light', true)).toBe('light')
  })

  it('stores explicit override when toggling away from system, and removes storage when returning to system', () => {
    // System is light (false):
    // 1. Toggle from system -> pins 'dark'
    expect(computeNextSchemeStorage(null, false)).toBe('dark')
    // 2. If OS switches to dark while 'dark' is pinned, toggling picks 'light' (different from OS dark) -> stores 'light'
    expect(computeNextSchemeStorage('dark', true)).toBe('light')
    // 3. If OS is light and 'dark' is pinned, toggling chooses 'light' (matches OS) -> clears storage to null
    expect(computeNextSchemeStorage('dark', false)).toBeNull()
  })

  it('updates meta[name="color-scheme"] and localStorage cleanly', () => {
    applyColorSchemeMeta('dark')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('dark')
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('dark')
    expect(getStoredScheme()).toBe('dark')

    applyColorSchemeMeta(null)
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark')
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBeNull()
    expect(getStoredScheme()).toBeNull()
  })
})
