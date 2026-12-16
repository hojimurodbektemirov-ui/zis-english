import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Manzilni GitHub Pages sozlamasi beradi (deploy.yml): o'z domenida '' , domensiz '/zis-english'.
// Brauzerda (F12) faqat siqilgan kod ko'rinadi: source map yo'q, izohlar va litsenziya izohlari olib tashlanadi.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? (process.env.BASE_PATH ?? '/zis-english').replace(/\/*$/, '/') : '/',
  plugins: [react()],
  // Eski Android doskalar va iPhone'lar: sintaksis Chrome 70 / Safari 13 gacha tushiriladi
  build: { sourcemap: false, target: ['chrome70', 'safari13', 'firefox78'] },
  esbuild: command === 'build' ? { legalComments: 'none' } : {},
}))
