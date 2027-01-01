import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

const APP_PATH = '/PhraseRooms/'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  optimizeDeps: { entries: ['index.html'] },
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicons/*.svg'],
      manifest: {
        id: APP_PATH,
        name: 'PhraseRooms',
        short_name: 'PhraseRooms',
        description: 'Комнаты с фразами: признания в любви, несмешные анекдоты, фразы 18+',
        lang: 'ru',
        background_color: '#e9dcf9',
        theme_color: '#8b5cf6',
        display: 'standalone',
        start_url: APP_PATH,
        scope: APP_PATH,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\//,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-styles' },
          },
        ],
      },
    }),
  ],
})
