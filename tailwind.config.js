/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require("nativewind/preset")],
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef7ff",
          100: "#d8ebff",
          200: "#baddff",
          300: "#8fc9ff",
          400: "#5dadff",
          500: "#318dff",
          600: "#1a6ff5",
          700: "#1458d3",
          800: "#1747aa",
          900: "#1a3d85",
          950: "#142752"
        }
      },
      boxShadow: {
        soft: "0 10px 35px rgba(15, 23, 42, 0.12)"
      }
    }
  },
  plugins: []
};
