/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B1020', paper: '#F6F7FB', line: '#E4E7EF', muted: '#5B6478',
        lime: '#D4FF3A', indigo: { DEFAULT: '#4338CA', soft: '#EEF0FF' },
        teal: { DEFAULT: '#0F766E', soft: '#E6F6F3' }, flame: '#C2410C', sun: '#FFC93C', grass: '#18794E', sky: '#2F7BF6', coral: '#F25C54',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Inter', 'sans-serif'],
        kid: ['Fredoka', '"Bricolage Grotesque"', 'sans-serif'],
      },
      boxShadow: { chunk: '0 5px 0 rgba(0,0,0,.18)' },
    },
  },
  plugins: [],
}
