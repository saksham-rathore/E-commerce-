/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF8F5',
        surface: '#FFFFFF',
        'surface-muted': '#F2EFE9',
        obsidian: '#0E0E10',
        charcoal: '#1C1C21',
        ash: '#6F6E75',
        hairline: '#E7E3DC',
        terracotta: '#C85A32',
        sage: '#3D6B58',
        gold: '#C99E48',
      },
    },
  },
  plugins: [],
};
