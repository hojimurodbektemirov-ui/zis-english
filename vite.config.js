import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Productionda sayt xojimurodbektemirov.uz/zis-english/ manzilida (GitHub Pages) ishlaydi.
// Brauzerda (F12) faqat siqilgan kod ko'rinadi: source map yo'q, izohlar va litsenziya izohlari olib tashlanadi.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/zis-english/' : '/',
  plugins: [react()],
  // Eski Android doskalar va iPhone'lar: sintaksis Chrome 70 / Safari 13 gacha tushiriladi
  build: { sourcemap: false, target: ['chrome70', 'safari13', 'firefox78'] },
  esbuild: command === 'build' ? { legalComments: 'none' } : {},
}))
