/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        manifest: {
          bg: "#171310",
          panel: "#221C17",
          panel2: "#2B241D",
          line: "rgba(226,112,58,0.2)",
          rust: "#E2703A",
          rustDim: "#B85A2C",
          ivory: "#F1E9DD",
          muted: "#8A7F72",
          queued: "#8A7F72",
          active: "#E2C13A",
          completed: "#5FBF7A",
          failed: "#E25A5A",
        },
      },
      fontFamily: {
        display: ["Oswald", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
