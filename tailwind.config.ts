import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1f2933',
        mist: '#f6f7f9',
        line: '#d9dee7',
        tomato: '#d84a3a',
        leaf: '#2f7d62',
      },
      boxShadow: {
        soft: '0 18px 50px rgba(31, 41, 51, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
