/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#effcf9",
          100: "#c8f6ed",
          200: "#91eddc",
          300: "#52ddc8",
          400: "#20c4af",
          500: "#08a795",
          600: "#04857a",
          700: "#086a63",
          800: "#0c5450",
          900: "#0f4542",
        },
        navy: {
          50: "#f4f6fa",
          100: "#e6ebf3",
          700: "#23324a",
          800: "#172235",
          900: "#0f1726",
        },
      },
      fontFamily: {
        sans: [
          "Plus Jakarta Sans",
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 3px rgba(15, 23, 38, 0.06), 0 4px 14px rgba(15, 23, 38, 0.04)",
        elevated: "0 12px 32px rgba(8, 106, 99, 0.12)",
      },
    },
  },
  plugins: [],
};
