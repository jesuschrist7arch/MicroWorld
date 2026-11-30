import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the built site works both locally and at
  // https://<user>.github.io/microworld/ on GitHub Pages.
  base: './',
})
