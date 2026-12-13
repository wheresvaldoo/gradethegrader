import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Wool-felt navy: the jacket body and the ink
        navy: {
          50: '#edf0f6', 100: '#d5dbe8', 200: '#abb7cf', 300: '#7e90b2', 400: '#566a92',
          500: '#3c4f78', 600: '#2c3d62', 700: '#20304f', 800: '#172440', 900: '#111b31', 950: '#0a1122',
        },
        // Chenille gold: grades and the one primary action
        gold: {
          50: '#fdf7e6', 100: '#faecc0', 200: '#f5db8a', 300: '#f0c95a', 400: '#e9b632',
          500: '#d29b16', 600: '#a87a0e', 700: '#7d5a0c',
        },
        // Heather-gray athletic knit (named "paper" so older class names keep working)
        paper: { DEFAULT: '#e8ebf0', deep: '#dce0e8', line: '#c6ccd8' },
        // Errors and destructive actions only
        alert: { 300: '#f4a39b', 400: '#ee7a6e', 500: '#d9473a', 600: '#bd3326', 700: '#98241a' },
      },
      fontFamily: {
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Headings and labels: condensed athletic sans
        serif: ['var(--font-label)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-label)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Varsity block letters: wordmark, page titles, grade patches
        display: ['var(--font-display)', 'var(--font-label)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
