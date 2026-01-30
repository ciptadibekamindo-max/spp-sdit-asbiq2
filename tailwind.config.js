/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0e5178',
          hover: '#0a3d5b', // Darker shade for hover
          light: '#e6eef2', // Very light shade for backgrounds
        },
        success: '#4ade80', // Soft green
        warning: '#facc15', // Neutral yellow
        error: '#f87171',   // Soft red
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
