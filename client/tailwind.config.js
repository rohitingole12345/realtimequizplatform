/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#06131f",
        brand: "#14b8a6",
        glow: "#f59e0b",
      },
      boxShadow: {
        panel: "0 24px 80px rgba(6, 19, 31, 0.35)",
      },
    },
  },
  plugins: [],
};
