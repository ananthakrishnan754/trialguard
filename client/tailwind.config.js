/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#FAF7F0',
          surface: '#FFFDF8',
          secondary: '#F1EADF',
        },
        text: {
          primary: '#2B2926',
          secondary: '#6F6861',
        },
        border: {
          DEFAULT: '#DED6C9',
        },
        accent: {
          DEFAULT: '#C96442',
          dark: '#9E5A43',
          hover: '#B85A3C',
        },
        sage: '#7D8B73',
        amber: '#D89A3D',
        danger: '#B85C50',
        info: '#5C728A',
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      borderRadius: {
        DEFAULT: '6px',
        lg: '8px',
      },
    },
  },
  plugins: [],
};
