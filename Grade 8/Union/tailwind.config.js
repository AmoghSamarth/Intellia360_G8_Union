/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fredoka One"', 'Nunito', 'sans-serif'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
      },
      fontWeight: {
        800: '800',
        900: '900',
      },
      spacing: {
        4.5: '1.125rem',
        88: '22rem',
      },
      colors: {
        canvas: '#F5F1FF',
        'canvas-alt': '#EDE5FF',
        lavender: '#DDD1FF',
        plum: '#30264A',
        'plum-muted': '#665B7D',
        primary: '#7953C7',
        'primary-soft': '#A78BFA',
        wonder: '#8B5CF6',
        story: '#EA7A35',
        simulate: '#0EA5E9',
        play: '#369B6E',
        reflect: '#6366F1',
        gold: '#F4C95D',
        success: '#4CAF82',
        error: '#E87575',
      },
      boxShadow: {
        soft: '0 12px 32px rgba(48, 38, 74, 0.08)',
        card: '0 18px 42px rgba(48, 38, 74, 0.10)',
      },
    },
  },
  plugins: [],
}
