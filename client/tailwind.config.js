/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
    '!./src/**/*.test.{js,jsx}',
    '!./src/test/**',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        serif: ['Young Serif', 'Georgia', 'serif'],
      },
      colors: {
        surface: {
          DEFAULT: 'rgb(var(--page) / <alpha-value>)',
          raised: 'rgb(var(--card) / <alpha-value>)',
          card: 'rgb(var(--card) / <alpha-value>)',
          input: 'rgb(var(--raised) / <alpha-value>)',
        },
        edge: {
          subtle: 'rgb(var(--raised) / <alpha-value>)',
          DEFAULT: 'rgb(var(--line) / <alpha-value>)',
          strong: 'rgb(var(--control) / <alpha-value>)',
        },
        control: 'rgb(var(--control) / <alpha-value>)',
        brand: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          hover: 'rgb(var(--accent-hover) / <alpha-value>)',
          ink: 'rgb(var(--ink) / <alpha-value>)',
        },
        content: {
          DEFAULT: 'rgb(var(--text) / <alpha-value>)',
          muted: 'rgb(var(--muted) / <alpha-value>)',
          subtle: 'rgb(var(--faint) / <alpha-value>)',
          faint: 'rgb(var(--faint) / <alpha-value>)',
        },
        danger: 'rgb(var(--dropped) / <alpha-value>)',
        status: {
          backlog: 'rgb(var(--backlog) / <alpha-value>)',
          playing: 'rgb(var(--playing) / <alpha-value>)',
          completed: 'rgb(var(--completed) / <alpha-value>)',
          dropped: 'rgb(var(--dropped) / <alpha-value>)',
          wishlist: 'rgb(var(--wishlist) / <alpha-value>)',
        },
      },
      keyframes: {
        floatA: {
          '0%, 100%': { transform: 'translateY(0px) rotate(-7deg)' },
          '50%': { transform: 'translateY(-16px) rotate(-7deg)' },
        },
        floatB: {
          '0%, 100%': { transform: 'translateY(6px) rotate(3deg)' },
          '50%': { transform: 'translateY(-10px) rotate(3deg)' },
        },
        floatC: {
          '0%, 100%': { transform: 'translateY(10px) rotate(11deg)' },
          '50%': { transform: 'translateY(-10px) rotate(11deg)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        floatA: 'floatA 5.2s ease-in-out infinite',
        floatB: 'floatB 6.8s ease-in-out infinite',
        floatC: 'floatC 7.6s ease-in-out infinite',
        glowPulse: 'glowPulse 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
