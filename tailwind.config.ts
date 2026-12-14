import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Blue-book navy: the shell, the exam-book cover, ballpoint ink
        navy: {
          50: '#f2f4fb', 100: '#e3e8f7', 200: '#c9d3f2', 300: '#a3b3e6', 400: '#7389d4',
          500: '#4a63bd', 600: '#2a43a0', 700: '#1a3080', 800: '#122463', 900: '#0c1a45', 950: '#081233',
        },
        // Gold marker: circles grades, fills bars, the one primary action
        gold: {
          50: '#fff9e6', 100: '#fff1c2', 200: '#ffe48a', 300: '#ffd966', 400: '#ffc72c',
          500: '#f0b400', 600: '#c99400', 700: '#8a6500',
        },
        // Notebook paper (the default ground, and light ink in navy mode)
        paper: { DEFAULT: '#fdfdfa', deep: '#f1f2f6', line: '#dde3f3' },
        // Cream index cards: the boxes that sit on the notebook page
        cream: { DEFAULT: '#fbf3df', deep: '#f5e8c8', line: '#e6d4a6' },
        // Notebook rules and margin
        rule: { DEFAULT: '#a9c1ea', margin: '#ef8f9a' },
        // Errors and destructive actions only
        alert: { 300: '#ffb0a6', 400: '#ff8576', 500: '#ef5a48', 600: '#cc3a2a', 700: '#a12a1d' },
      },
      fontFamily: {
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Printed: headings and names, slab like a typed worksheet or exam book cover
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        display: ['var(--font-serif)', 'Georgia', 'serif'],
        // Small printed form labels and figures share the body face
        mono: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Written by hand: grades, filled-in fields, short notes
        hand: ['var(--font-hand)', 'cursive'],
      },
      boxShadow: {
        // A card resting on paper: soft, slightly offset down
        paper: '0 1px 0 rgb(12 26 69 / 0.04), 0 3px 8px -3px rgb(12 26 69 / 0.16)',
      },
      keyframes: {
        'pen-draw': { from: { strokeDashoffset: '1' }, to: { strokeDashoffset: '0' } },
        'stamp-in': {
          '0%': { opacity: '0', transform: 'rotate(-8deg) scale(1.6)' },
          '60%': { opacity: '1', transform: 'rotate(-8deg) scale(0.96)' },
          '100%': { opacity: '1', transform: 'rotate(-8deg) scale(1)' },
        },
        'rail-grow': { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
      },
    },
  },
  plugins: [],
};
export default config;
