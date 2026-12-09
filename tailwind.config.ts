import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Ink and paper
        navy: {
          50: '#eef1f6', 100: '#d6dce8', 200: '#aeb9cf', 300: '#8091b1', 400: '#57698f',
          500: '#3d4f75', 600: '#2d3c5c', 700: '#223049', 800: '#1a2539', 900: '#131b2a', 950: '#0c111b',
        },
        gold: {
          50: '#faf6ec', 100: '#f2e8cf', 200: '#e6d3a4', 300: '#d9bf84', 400: '#cfae70',
          500: '#b8924a', 600: '#957539', 700: '#735a2d',
        },
        paper: { DEFAULT: '#f8f4ea', deep: '#f1ead9', line: '#e3d9c3' },
        // Red grading pen
        pen: { 300: '#f39b93', 400: '#ec6f64', 500: '#d8473b', 600: '#bf3227', 700: '#9c2219' },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
        pen: ['var(--font-pen)', 'cursive'],
      },
    },
  },
  plugins: [],
};
export default config;
