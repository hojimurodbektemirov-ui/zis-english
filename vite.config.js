import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Productionda sayt xojimurodbektemirov.uz/zis-english/ manzilida (GitHub Pages) ishlaydi.
// Brauzerda (F12) faqat siqilgan kod ko'rinadi: source map yo'q, izohlar va litsenziya izohlari olib tashlanadi.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/zis-english/' : '/',
  plugins: [react()],
  build: { sourcemap: false },
  esbuild: command === 'build' ? { legalComments: 'none' } : {},
}))
