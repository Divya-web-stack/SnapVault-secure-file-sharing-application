/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        primary: '#4F46E5',
        secondary: '#818CF8',
        glass: 'rgba(255,255,255,0.1)',
      },
    },
  },
  plugins: [],
}
