import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Относительный base: сборка работает и в корне домена, и в подпапке GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
})
