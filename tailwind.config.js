/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0B3D91',
          dark: '#082A66',
          light: '#1E56B0'
        },
        active: { DEFAULT: '#16A34A', bg: '#DCFCE7' },
        followup: { DEFAULT: '#CA8A04', bg: '#FEF9C3' },
        overdue: { DEFAULT: '#DC2626', bg: '#FEE2E2' },
        surface: '#F4F5F7',
        card: '#FFFFFF'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)'
      }
    }
  },
  plugins: []
}
