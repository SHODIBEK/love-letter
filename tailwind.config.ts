import type { Config } from 'tailwindcss'
import { colors } from './src/config/theme'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        milk: colors.milk,
        cream: colors.cream,
        powder: colors.powder,
        burgundy: colors.burgundy,
        gold: colors.gold,
        ink: colors.ink,
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Marck Script"', 'cursive'],
      },
    },
  },
  plugins: [],
} satisfies Config
