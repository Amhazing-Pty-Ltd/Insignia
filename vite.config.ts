import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Build stamp (house standard): Workers Builds sha, then local git, then 'local'.
function buildSha(): string {
  const fromCi = process.env.WORKERS_CI_COMMIT_SHA || process.env.GITHUB_SHA
  if (fromCi) return fromCi
  try {
    return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return 'local'
  }
}

export default defineConfig({
  define: {
    __BUILD_SHA__: JSON.stringify(buildSha()),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'Insignia: military rank solitaire',
        short_name: 'Insignia',
        description: 'Learn military ranks, and which are equivalent across services and nations, by playing solitaire with rank insignia.',
        lang: 'en-AU',
        theme_color: '#1d2b22',
        background_color: '#1d2b22',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: '/index.html',
        // Never answer the API, or a certificate page (rendered by the Worker),
        // with the cached app shell.
        navigateFallbackDenylist: [/^\/api/, /^\/certificate\//],
      },
    }),
  ],
  server: {
    // During `vite dev`, proxy the API to a locally running Worker (`npm run worker:dev`, port 8787).
    proxy: { '/api': { target: 'http://localhost:8787', changeOrigin: true } },
  },
})
