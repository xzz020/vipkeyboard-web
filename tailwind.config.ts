import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
        "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      colors: {
        accent: {
          50: '#FFF8E5',
          100: '#FFECB8',
          200: '#FFE08A',
          300: '#FFF100',//'#FFD45C',
          400: '#FFC82E',
          500: '#FFBC00',
          600: '#CC9600',
          700: '#997100',
          800: '#664B00',
          900: '#332600'
        }
      }
    },
  },
  plugins: [],
};
export default config;
