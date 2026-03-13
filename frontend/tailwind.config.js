/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#e2e8f0",
        shell: "#020617",
        panel: "#0f172a",
        panelAlt: "#111827",
        line: "#334155",
        accent: "#0f766e",
        danger: "#b91c1c",
        warning: "#ea580c",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(148, 163, 184, 0.14), 0 20px 60px rgba(2, 6, 23, 0.55)",
      },
      fontFamily: {
        sans: ["'IBM Plex Sans'", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
