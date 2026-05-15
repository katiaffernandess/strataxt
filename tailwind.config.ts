import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#27A242',
          dark:    '#1A3A1A',
          light:   '#E8F5EC',
          mid:     '#A8D5B5',
        },
      },
    },
  },
  plugins: [],
}
export default config
