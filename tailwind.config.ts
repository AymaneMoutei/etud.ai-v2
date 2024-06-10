import type { Config } from "tailwindcss";
import { nextui } from "@nextui-org/react";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      colors: {
        etudAi: {
          100: "#f7f3ff",
          200: "#e0d1ff",
          300: "#c9aeff",
          400: "#a573ff",
          500: "#7f37ff",
          600: "#6f31e6",
          700: "#4a2180",
          800: "#391960",
          900: "#291240",
        },
      },
      fontFamily: {
        JetBrainsMono: ["JetBrains Mono", "monospace"],
        Poppins: ["Poppins", "sans-serif"],
        Raleway: ["Raleway", "sans-serif"],
        Roboto: ["Roboto", "sans-serif"],
        Merriweather: ["Merriweather", "sans-serif"],
        Lato: ["Lato"],
        Montserrat: ["Montserrat"],
        Inter: ["Inter"],
        Test: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Ubuntu",
          "sans-serif",
        ],
      },
    },
  },
  darkMode: "class",
  plugins: [nextui()],
};
export default config;
