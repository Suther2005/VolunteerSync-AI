/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        head: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        bg: {
          primary: '#0a0f1e',
          secondary: '#0f1628',
          tertiary: '#141d35',
        },
        card: {
          DEFAULT: '#161f38',
          hover: '#1a2540',
        },
        accent: {
          DEFAULT: '#4f8ef7',
          purple: '#7c6af7',
          green: '#22d3a5',
          amber: '#f5a623',
          red: '#f75252',
          teal: '#2dd4bf',
          pink: '#f472b6',
        },
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'count-up': 'countUp 0.5s ease',
        'slide-in': 'slideIn 0.3s ease',
      },
    },
  },
  plugins: [],
}
