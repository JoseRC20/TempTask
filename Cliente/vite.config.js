import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Redirige /api al backend para evitar CORS y no codificar la URL en el cliente.
    proxy: { '/api': 'http://localhost:4000' },
  },
})
