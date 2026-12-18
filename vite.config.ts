import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves at https://<user>.github.io/Cards/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/Cards/',
})
