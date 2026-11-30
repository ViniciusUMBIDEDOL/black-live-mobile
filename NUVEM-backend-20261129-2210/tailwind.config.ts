import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#07070a",
        panel: "#101013",
        panel2: "#141418",
        line: "#26262d",
        accent: "#fe2c55",
        accent2: "#ff4d71",
        good: "#34d399",
        warn: "#fbbf24",
        bad: "#f87171",
        text: "#f2f2f5",
        muted: "#9a9aa5",
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
