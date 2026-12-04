import type { ColorSchemePreference, ResolvedColorScheme } from '../types'
import { safeGetItem, safeRemoveItem, safeSetItem } from './storage'

export const COLOR_SCHEME_STORAGE_KEY = 'classroom-toolkit:color-scheme'

export function getStoredScheme(): ColorSchemePreference {
  const value = safeGetItem(COLOR_SCHEME_STORAGE_KEY)
  if (value === 'light' || value === 'dark') {
    return value
  }
  return null
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function getRenderedScheme(
  stored: ColorSchemePreference,
  systemPrefersDark: boolean,
): ResolvedColorScheme {
  if (stored === 'light' || stored === 'dark') {
    return stored
  }
  return systemPrefersDark ? 'dark' : 'light'
}

export function computeNextSchemeStorage(
  stored: ColorSchemePreference,
  systemPrefersDark: boolean,
): ColorSchemePreference {
  const currentRendered = getRenderedScheme(stored, systemPrefersDark)
  const target: ResolvedColorScheme = currentRendered === 'dark' ? 'light' : 'dark'
  const systemScheme: ResolvedColorScheme = systemPrefersDark ? 'dark' : 'light'

  if (target === systemScheme) {
    return null
  }
  return target
}

export function applyColorSchemeMeta(stored: ColorSchemePreference): void {
  if (stored === 'light' || stored === 'dark') {
    safeSetItem(COLOR_SCHEME_STORAGE_KEY, stored)
  } else {
    safeRemoveItem(COLOR_SCHEME_STORAGE_KEY)
  }

  if (typeof document !== 'undefined') {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
    if (meta) {
      meta.content = stored ?? 'light dark'
    }
  }
}
