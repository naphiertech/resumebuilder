/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--bg)',
        ink: 'var(--ink)',
        gray: {
          50: 'var(--gray-50)',
          100: 'var(--gray-100)',
          200: 'var(--gray-200)',
          300: 'var(--gray-300)',
          400: 'var(--gray-400)',
          500: 'var(--gray-500)',
          600: 'var(--gray-600)',
          700: 'var(--gray-700)',
          800: 'var(--gray-800)',
          900: 'var(--gray-900)',
          950: 'var(--gray-950)',
        },
      },
      fontFamily: {
        sans: ['Geist', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        serif: ['"EB Garamond"', 'Garamond', 'Georgia', 'serif'],
      },
      boxShadow: {
        'bryl-card': '0 8px 22px -14px rgba(0, 0, 0, 0.25)',
        'bryl-hover': '0 18px 36px -20px rgba(0, 0, 0, 0.35)',
        'bryl-modal': '0 40px 90px -20px rgba(0, 0, 0, 0.35)',
      },
    },
  },
  plugins: [],
}
