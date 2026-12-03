import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const backend = loadEnv(mode, process.cwd(), 'ATHENA_').ATHENA_BACKEND || 'http://localhost:8000'
  const destino = { target: backend, changeOrigin: true, cookieDomainRewrite: '' }

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/v1': destino,
        '/health': destino,
      },
    },
    test: {
      environment: 'jsdom',
    },
  }
})
