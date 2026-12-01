import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // `@/x` means `src/x` (same mapping as `paths` in tsconfig.app.json)
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // The backend's CORS_ORIGIN allows http://localhost:3000
    port: 3000,
    strictPort: true,
  },
  preview: { port: 3000, strictPort: true },
})
