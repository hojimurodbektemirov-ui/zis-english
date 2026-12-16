import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Productionda sayt https://zis-english.uz/ manzilida (GitHub Pages, o'z domeni) ishlaydi.
// Brauzerda (F12) faqat siqilgan kod ko'rinadi: source map yo'q, izohlar va litsenziya izohlari olib tashlanadi.
export default defineConfig(({ command }) => ({
  base: '/',
  plugins: [react()],
  build: { sourcemap: false },
  esbuild: command === 'build' ? { legalComments: 'none' } : {},
}))
