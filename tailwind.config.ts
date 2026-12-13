import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Blueprint navy: the ground in navy mode, the ink in paper mode
        navy: {
          50: '#f2f4fb', 100: '#e3e8f7', 200: '#c9d3f2', 300: '#a3b3e6', 400: '#7389d4',
          500: '#4a63bd', 600: '#2a43a0', 700: '#1a3080', 800: '#122463', 900: '#0c1a45', 950: '#081233',
        },
        // Gold cells: grades and the one primary action
        gold: {
          50: '#fff9e6', 100: '#fff1c2', 200: '#ffe48a', 300: '#ffd966', 400: '#ffc72c',
          500: '#f0b400', 600: '#c99400', 700: '#8a6500',
        },
        // White graph paper (paper mode ground, and light ink in navy mode)
        paper: { DEFAULT: '#f6f7fb', deep: '#eceffa', line: '#dde3f3' },
        // Errors and destructive actions only
        alert: { 300: '#ffb0a6', 400: '#ff8576', 500: '#ef5a48', 600: '#cc3a2a', 700: '#a12a1d' },
      },
      fontFamily: {
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Grid-built chamfered face: headings, labels, figures
        serif: ['var(--font-grid)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-grid)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-grid)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'cell-in': {
          '0%': { opacity: '0', transform: 'scale(0.2)' },
          '70%': { opacity: '1', transform: 'scale(1.12)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'draw': { from: { strokeDashoffset: 'var(--len)' }, to: { strokeDashoffset: '0' } },
      },
    },
  },
  plugins: [],
};
export default config;
