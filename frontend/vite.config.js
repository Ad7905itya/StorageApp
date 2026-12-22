import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// const backendUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 3000,
    proxy: {
      '/user': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
      },
      '/directory': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
      },
      '/file': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
      }
    }
  },
})
