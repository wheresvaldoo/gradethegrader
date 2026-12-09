import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f8',
          100: '#d5deec',
          200: '#aebfd9',
          300: '#7f97bf',
          400: '#5672a3',
          500: '#3a5687',
          600: '#2b426c',
          700: '#213456',
          800: '#172641',
          900: '#0f1b30',
          950: '#09111f',
        },
        gold: {
          50: '#fbf7ee',
          100: '#f4ead2',
          200: '#e9d5a6',
          300: '#dcbe7f',
          400: '#cfae70',
          500: '#b8924a',
          600: '#9a763a',
          700: '#7a5c2f',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
