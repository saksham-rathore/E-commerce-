/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: '#FFF9F1',
        surface: '#FFFCF7',
        'surface-muted': '#F1E8DE',
        obsidian: '#33272A',
        charcoal: '#46383B',
        ash: '#7B7070',
        hairline: '#E7DCD1',
        terracotta: '#A66363',
        sage: '#657A67',
        gold: '#C08B65',
      },
    },
  },
  plugins: [],
};
