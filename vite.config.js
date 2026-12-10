import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Productionda sayt xojimurodbektemirov.uz/zis-english/ manzilida (GitHub Pages) ishlaydi
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/zis-english/' : '/',
  plugins: [react()],
}))
