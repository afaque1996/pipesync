/** @type {import('tailwindcss').Config} */
const config = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        pipeline: {
          primary: '#22d3ee',
          secondary: '#6366f1',
          accent: '#f472b6',
        },
      },
    },
  },
  plugins: [],
}

export default config
