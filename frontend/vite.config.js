import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// In development the API runs on :8080; /api is proxied so the browser sees one origin (as with Caddy in production).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: { '^/api/': process.env.API_PROXY ?? 'http://localhost:8080' }, // not '/api' – that prefix also matches /apie
  },
})
