/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B1020', paper: '#F6F7FB', line: '#E4E7EF', muted: '#5B6478',
        lime: '#D4FF3A', indigo: { DEFAULT: '#4338CA', soft: '#EEF0FF' },
        teal: { DEFAULT: '#0F766E', soft: '#E6F6F3' }, flame: '#C2410C', sun: '#FFC93C', grass: '#18794E', sky: '#184DB0', coral: '#F25C54',
      },
      // Matn, fon va chegara ranglari rejimga (yorug' / ko'zni asrash / qorong'i) qarab index.css dagi o'zgaruvchilardan olinadi,
      // shuning uchun hover:, focus: va /75 kabi variantlar ham moslashadi.
      textColor: {
        ink: v('t-ink'), muted: v('t-muted'), indigo: { DEFAULT: v('t-indigo') }, teal: { DEFAULT: v('t-teal') }, flame: v('t-flame'), sky: { DEFAULT: v('t-sky') },
        green: { 700: v('t-green'), 800: v('t-green'), 900: v('t-green') }, red: { 700: v('t-red'), 800: v('t-red'), 900: v('t-red') },
        amber: { 700: v('t-amber'), 800: v('t-amber'), 900: v('t-amber') }, blue: { 800: v('t-blue'), 900: v('t-blue') }, orange: { 900: v('t-orange') }, fuchsia: { 700: v('t-fuchsia') },
      },
      backgroundColor: { paper: v('b-paper'), indigo: { soft: v('b-indigosoft') }, red: { 50: v('b-redsoft') } },
      borderColor: { line: v('b-line'), ink: v('b-edge') },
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
