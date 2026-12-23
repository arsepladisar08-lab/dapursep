/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif']
      },
      colors: {
        cream: '#FDFBF7',
        sand: '#F3EFE6',
        forest: '#132A24',
        sage: '#3D544E',
        helper: '#526A63',
        tealBrand: '#0F766E',
        tealHover: '#115E59',
        borderWarm: '#E4DDD0'
      }
    }
  },
  plugins: []
};
