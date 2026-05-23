import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const VENDOR_MAP: Record<string, string> = {
  'node_modules/react/': 'react',
  'node_modules/react-dom/': 'react',
  'node_modules/scheduler/': 'react',
  'node_modules/react-router': 'react',
  'node_modules/@tanstack/': 'query',
  'node_modules/@octokit/': 'octokit',
  'node_modules/dexie': 'dexie',
  'node_modules/i18next': 'i18n',
  'node_modules/react-i18next': 'i18n',
  'node_modules/radix-ui': 'radix',
  'node_modules/@radix-ui/': 'radix',
  'node_modules/lucide-react': 'icons',
  'node_modules/@fontsource-variable/': 'fonts',
}

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          for (const [needle, name] of Object.entries(VENDOR_MAP)) {
            if (id.includes(needle)) return name
          }
        },
      },
    },
  },
})
