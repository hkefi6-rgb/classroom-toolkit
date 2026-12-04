import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const require = createRequire(import.meta.url)

// input-switch-polyfill fetches ./input-switch-polyfill.css relative to its module URL.
// Emitting it at assets/input-switch-polyfill.css ensures import.meta.resolve() succeeds in production & offline SW.
function emitSwitchPolyfillCss(): Plugin {
  return {
    name: 'emit-switch-polyfill-css',
    generateBundle() {
      const cssPath = require.resolve('input-switch-polyfill/input-switch-polyfill.css')
      this.emitFile({
        type: 'asset',
        fileName: 'assets/input-switch-polyfill.css',
        source: readFileSync(cssPath, 'utf-8'),
      })
    },
  }
}

export default defineConfig({
  optimizeDeps: {
    exclude: ['input-switch-polyfill'],
  },
  plugins: [
    react(),
    tailwindcss(),
    emitSwitchPolyfillCss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.svg',
        'apple-touch-icon.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'maskable-icon-512x512.png',
      ],
      manifest: {
        id: '/',
        name: 'أدوات القسم',
        short_name: 'أدوات القسم',
        description: 'أدوات عملية لإدارة القسم الدراسي: المؤقت، القرعة، وتوزيع المجموعات',
        dir: 'rtl',
        lang: 'ar',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f6f4ef',
        theme_color: '#0f5c5c',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
})
