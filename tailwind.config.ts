import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        usti: {
          primary: '#0F3D6E',
          'primary-hover': '#0A2C52',
          'primary-light': '#E8F0F8',
          accent: '#B45309',
          'accent-light': '#FEF3C7',
          available: '#15803D',
          'available-bg': '#DCFCE7',
          occupied: '#B91C1C',
          'occupied-bg': '#FEE2E2',
          pending: '#D97706',
          'pending-bg': '#FEF3C7',
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          text: '#0F172A',
          muted: '#475569',
          border: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
