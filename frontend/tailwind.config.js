import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#205143',
          50: '#e8f0ed',
          100: '#c9ddd5',
          200: '#a1c4b6',
          300: '#78ab97',
          400: '#4f9278',
          500: '#205143',
          600: '#1a4237',
          700: '#14332b',
          800: '#0e241f',
          900: '#081512',
        },
        secondary: {
          DEFAULT: '#4bddb7',
          50: '#eafdf8',
          100: '#c8f8ea',
          200: '#96f0d7',
          300: '#4bddb7',
          400: '#2ec9a2',
          500: '#20a686',
          600: '#18836b',
          700: '#136354',
        },
        surface: '#dde4e6',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
      },
      backdropBlur: {
        xs: '2px',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [typography],
};
