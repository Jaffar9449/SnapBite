/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        accent: {
          DEFAULT: '#22C55E',
          hover: '#16A34A',
          soft: '#F0FDF4',
          border: '#BBF7D0',
        },
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(15, 23, 42, 0.06), 0 1px 3px 0 rgba(15, 23, 42, 0.04)',
        card: '0 8px 28px -6px rgba(15, 23, 42, 0.08), 0 2px 6px -1px rgba(15, 23, 42, 0.04)',
      },
      keyframes: {
        pageEnter: {
          '0%': { opacity: '0', transform: 'translate3d(0, 10px, 0)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translate3d(0, 12px, 0)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        chipIn: {
          '0%': { opacity: '0', transform: 'scale(0.88)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        softPulse: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
        scanSweep: {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '100%': { transform: 'translate3d(0, 98%, 0)' },
        },
      },
      animation: {
        'page-enter': 'pageEnter 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-up': 'fadeUp 0.34s cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scaleIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) both',
        'chip-in': 'chipIn 0.18s cubic-bezier(0.22, 1, 0.36, 1) both',
        'soft-pulse': 'softPulse 2.8s ease-in-out infinite',
        'scan-sweep': 'scanSweep 1.6s ease-in-out infinite alternate',
      },
    },
  },
  plugins: [],
};
