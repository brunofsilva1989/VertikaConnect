/** Vertika Connect — Tailwind config
 *  Build: npm run build  (gera assets/css/main.css minificado)
 *  Dev:   npm run dev    (watch)
 */
module.exports = {
  content: ['./site/**/*.html', './site/assets/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#080808', 900: '#0B0F14', 850: '#101820', 800: '#0F172A', 700: '#1E293B' },
        brand: { blue: '#2563EB', violet: '#7C3AED', sky: '#60A5FA', lilac: '#A78BFA' },
        paper: '#F8FAFC',
      },
      fontFamily: {
        sans: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: { site: '1240px' },
      letterSpacing: { label: '.22em' },
    },
  },
  plugins: [],
};
