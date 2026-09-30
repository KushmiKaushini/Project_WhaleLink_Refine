import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  presets: [require('@whalelink/config/tailwind.preset.js')],
  plugins: [require('@tailwindcss/typography')],
} satisfies Config
