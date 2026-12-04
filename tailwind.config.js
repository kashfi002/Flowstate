/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F2F4F6',
        ink: '#101C28',
        muted: '#5B6B7A',
        line: '#D9DFE5',
        flow: { DEFAULT: '#0F766E', dark: '#0B5D57', soft: '#D8EFEC' },
        ok: { DEFAULT: '#1B7F4B', soft: '#DDF3E6' },
        bad: { DEFAULT: '#B42318', soft: '#FDECEA' },
        warn: { DEFAULT: '#8A5A00', soft: '#FFF3D6' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
