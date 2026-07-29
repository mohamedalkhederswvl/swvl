/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        aurora: {
          DEFAULT: '#1a5632',
          '50': '#f0f5f0',
          '100': '#d9e6d9',
          '200': '#b3ccb3',
          '300': '#80aa80',
          '400': '#4d884d',
          '500': '#1a5632',
          '600': '#2d7a4a',
          '700': '#1a4a2a',
          '800': '#0d2a1a',
          '900': '#051a0d',
        },
        ink: {
          '50': '#f5f5f5',
          '100': '#e5e5e5',
          '200': '#cccccc',
          '300': '#a3a3a3',
          '400': '#808080',
          '500': '#666666',
          '600': '#4d4d4d',
          '700': '#333333',
          '800': '#1e1e1e',
          '900': '#0d0d0d',
        },
        emerald: {
          '50': '#ecfdf5',
          '100': '#d1fae5',
          '200': '#a7f3d0',
          '300': '#6ee7b7',
          '400': '#34d399',
          '500': '#10b981',
          '600': '#059669',
          '700': '#047857',
          '800': '#065f46',
          '900': '#064e3b',
        },
      },
      fontFamily: {
        brand: ['Cairo', 'Tajawal', 'sans-serif'],
      },
    },
  },
  plugins: [],
}