/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./Components/**/*.{js,jsx,ts,tsx}",
    "./Modals/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Keep in sync with constants/theme.js
      colors: {
        bg: "#F4F1EC",
        card: "#FFFFFF",
        line: "#E4DED4",
        text: "#1D1B18",
        muted: "#8C8579",
        accent: "#2F6B4F",
        accentSoft: "#E3EEE7",
        danger: "#D9480F",
      },
    },
  },
  plugins: [],
};
