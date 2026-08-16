/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#edf7ef',
          100: '#d8f0dc',
          200: '#b5e2bf',
          300: '#85c99a',
          400: '#58af74',
          500: '#34704c',
          600: '#2a5a3d',
          700: '#1f4530',
          800: '#153524',
          900: '#0b2518',
        }
      }
    }
  },
  plugins: [],
}
