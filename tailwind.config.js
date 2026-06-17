/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0A1C56',
        'navy-deep': '#061333',
        'navy-light': '#1C3373',
        gold: '#D4AF37',
        'gold-light': '#E8CC6B',
        'gold-dim': '#A6862A',
        chalk: '#F4F5F7',
        ink: '#10162B',
      },
      fontFamily: {
        display: ['Oswald', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.2em',
      },
    },
  },
  plugins: [],
}
