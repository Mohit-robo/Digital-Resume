const { neutral } = require("tailwindcss/colors");

// Brand is black / white / gray. `stone`, `indigo` and `purple` are remapped to neutral shades so the
// existing class names recolor without touching every view; real colour is kept for state (green, amber, red, blue).
const ink = {
  50: neutral[50], 100: neutral[100], 200: neutral[200], 300: neutral[300], 400: neutral[400],
  500: neutral[600], 600: neutral[900], 700: neutral[800], 800: neutral[800], 900: neutral[900], 950: neutral[950],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  // The app is light only. Without this, `dark:` classes follow the OS setting and generated components turn gray-on-white.
  darkMode: "class",
  content: [
    
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        stone: neutral,
        indigo: ink,
        purple: ink,
        background: {
          DEFAULT: "#FAFAFA",
          subtle: neutral[100],
          muted: neutral[200],
          elevated: "#FFFFFF",
          sidebar: neutral[100],
        },
        border: {
          DEFAULT: neutral[200],
          subtle: neutral[300],
          focus: neutral[900],
        },
        primary: {
          DEFAULT: neutral[900],
          hover: neutral[800],
          light: neutral[700],
        },
        accent: {
          purple: neutral[700],
          cyan: "#0891B2",
          emerald: "#059669",
          amber: "#D97706",
          rose: "#E11D48",
        },
      },
    },
  },
  plugins: [],
};
