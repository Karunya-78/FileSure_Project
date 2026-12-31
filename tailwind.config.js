/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      colors: {
        navy: {
          950: '#080D1B',
          900: '#0C1427',
          850: '#101A32',
          800: '#162344',
          700: '#1F315E',
        },
        electric: {
          DEFAULT: '#477BFF',
          light: '#6F9BFF',
          dark: '#2F5FE0',
        },
        cyanGlow: '#00D9FF',
        violetGlow: '#8765FF',
        mutedText: '#9AA9C5',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(2, 6, 23, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        'glass-hover': '0 12px 40px rgba(71, 123, 255, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
        'search-glow': '0 0 0 1px rgba(71, 123, 255, 0.65), 0 0 32px rgba(0, 217, 255, 0.16), 0 16px 40px rgba(2, 6, 23, 0.65)',
        'btn-glow': '0 4px 20px rgba(71, 123, 255, 0.45)',
        drawer: '-16px 0 60px rgba(2, 6, 23, 0.78)',
      },
      animation: {
        'float-slow': 'float-y 7s ease-in-out infinite',
        'float-delayed': 'float-y 8.5s ease-in-out 1.4s infinite',
        'float-reverse': 'float-y-reverse 9s ease-in-out 0.7s infinite',
        'pulse-glow': 'pulse-glow 4s ease-in-out infinite',
      },
      keyframes: {
        'float-y': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-9px)' },
        },
        'float-y-reverse': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(8px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.9' },
        },
      },
    },
  },
  plugins: [],
};
