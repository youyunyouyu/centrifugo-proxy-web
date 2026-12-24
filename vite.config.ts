import path from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    // Dev proxy so frontend calls /api/admin/routes hit the local Admin server directly.
    // Path is identical on both sides, so no rewrite needed.
    proxy: {
      '/api': {
        target: 'http://localhost:9001',
        changeOrigin: true,
      },
      '/healthz': {
        target: 'http://localhost:9001',
        changeOrigin: true,
      },
      '/status': {
        target: 'http://localhost:9001',
        changeOrigin: true,
      },
    },
  },
})
