/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ocean: {
          950: '#0a0f1e', // Ultra-deep naval blue (Canvas background)
          900: '#111827', // Dark maritime navy (Surface / Headers)
          800: '#1a2035', // Midnight blue (Card containers)
          700: '#1e2a3a', // Grid & sub-surface stroke
          600: '#2d3748', // Component border default
          500: '#374151', // Hover state border
        },
        whale: {
          blue: '#38bdf8',
          cyan: '#22d3ee',
          teal: '#2dd4bf',
        },
        risk: {
          low: '#22c55e',
          moderate: '#f59e0b',
          high: '#ef4444',
          critical: '#dc2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 20px -5px rgba(34, 211, 238, 0.3)',
        'glow-danger': '0 0 20px -5px rgba(239, 68, 68, 0.4)',
      },
    },
  },
  plugins: [],
}
