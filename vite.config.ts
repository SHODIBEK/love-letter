import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages: сайт обслуживается по адресу https://SHODIBEK.github.io/love-letter/
export default defineConfig({
  base: '/love-letter/',
  plugins: [react()],
  build: {
    target: ['es2020', 'safari14'],
    assetsInlineLimit: 0,
  },
})
