/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'rime': {
          50: '#f4f9ec',
          100: '#e6f2d5',
          200: '#cee6af',
          300: '#aed581',
          400: '#8bc34a',
          500: '#7CB342',
          600: '#689F38',
          700: '#558B2F',
          800: '#33691E',
          900: '#1B5E20',
        },
        'dark': {
          900: '#0f1219',
          800: '#1a1f2e',
          700: '#232a3b',
          600: '#2d3748',
          500: '#3d4a5c',
        }
      }
    },
  },
  plugins: [],
}