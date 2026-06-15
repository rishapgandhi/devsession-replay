/** @type {import('tailwindcss').Config} */
export default {
  content: ['./entrypoints/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { replay: { 500: '#f97316', 600: '#ea580c', 700: '#c2410c' } },
    },
  },
  plugins: [],
};
