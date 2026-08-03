/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          light: "#F6F7FB",
          dark: "#0B0E17",
        },
        ink: "#161B2E",
        primary: {
          DEFAULT: "#3730A3",
          light: "#4F46E5",
          dark: "#2C2582",
        },
        urgent: "#FF5D3A",
        resolved: "#0EA773",
        surface: {
          light: "rgba(255,255,255,0.65)",
          dark: "rgba(22,27,46,0.55)",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        xl2: "20px",
      },
      boxShadow: {
        soft: "0 8px 30px rgba(22, 27, 46, 0.08)",
        softDark: "0 8px 30px rgba(0, 0, 0, 0.4)",
        glow: "0 0 0 4px rgba(55, 48, 163, 0.12)",
      },
      keyframes: {
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.4)", opacity: "0" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
        floatUp: {
          "0%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
          "100%": { transform: "translateY(0px)" },
        },
      },
      animation: {
        pulseRing: "pulseRing 1.8s cubic-bezier(0.4,0,0.6,1) infinite",
        floatUp: "floatUp 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};