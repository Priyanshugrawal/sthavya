/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sthavya: {
          blue: '#1E32B8',
          'blue-hover': '#162594',
          'blue-soft': '#EEF2FF',
          ink: '#0B0F19',
          surface: '#FFFFFF',
          emerald: '#059669',
          amber: '#D97706',
          red: '#DC2626',
          violet: '#7C3AED',
        },
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(11, 15, 25, 0.06), 0 8px 24px -12px rgba(11, 15, 25, 0.10)',
        float: '0 12px 32px -8px rgba(11, 15, 25, 0.18), 0 2px 6px rgba(11, 15, 25, 0.08)',
        pin: '0 6px 16px -4px rgba(11, 15, 25, 0.28)',
      },
      animation: {
        'pulse-ring': 'pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
        'slide-up': 'slide-up 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        'fade-in': 'fade-in 0.2s ease-out',
        'spin-slow': 'spin 1.8s linear infinite',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.85)', opacity: '0.75' },
          '70%': { transform: 'scale(1.85)', opacity: '0' },
          '100%': { transform: 'scale(1.85)', opacity: '0' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(18px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
