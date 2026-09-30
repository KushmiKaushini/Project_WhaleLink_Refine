import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ocean: {
          950: '#0a0f1e',  // Page background
          900: '#111827',  // Header / sidebar
          800: '#1a2035',  // Cards
          700: '#1e2a3a',  // Chart grid lines
          600: '#2d3748',  // Borders
          500: '#374151',  // Hover borders
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
} satisfies Config
