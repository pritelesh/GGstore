import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "var(--kg-navy-950)",
          900: "var(--kg-navy-900)",
          800: "var(--kg-navy-800)",
        },
        gold: {
          500: "var(--kg-gold-500)",
          400: "var(--kg-gold-400)",
        },
        white: "var(--kg-white)",
        gray: {
          300: "var(--kg-gray-300)",
        },
        success: "var(--kg-success)",
        danger: "var(--kg-danger)",
      },
      boxShadow: {
        "neu-out": "var(--shadow-neu-out)",
        "neu-in": "var(--shadow-neu-in)",
      },
      borderRadius: {
        DEFAULT: "20px",
        card: "20px",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;