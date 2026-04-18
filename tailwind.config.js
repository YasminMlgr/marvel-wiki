/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Bebas Neue'", "cursive"],
        body: ["'Barlow'", "sans-serif"],
        mono: ["'Share Tech Mono'", "monospace"],
      },
      colors: {
        marvel: {
          red: "#E62429",
          dark: "#0a0a0a",
          gray: "#1a1a1a",
          border: "#2a2a2a",
          gold: "#F5A623",
          blue: "#1D6FA4",
        },
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease forwards",
        "slide-up": "slideUp 0.5s ease forwards",
        "glow-pulse": "glowPulse 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: "translateY(30px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        glowPulse: { "0%,100%": { boxShadow: "0 0 5px #E6242933" }, "50%": { boxShadow: "0 0 20px #E6242966" } },
      },
    },
  },
  plugins: [],
}
