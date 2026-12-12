/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        chronica: ["Chronica Pro", "sans-serif"],
        display: ["var(--font-display)", "Inter Tight", "sans-serif"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Newsreader", "serif"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        ink: "#1c1c1c",
        royal: "#0f00b0",
        electric: "#3b15eb",
        sky: "#6ccaff",
        tangerine: "#f48502",
        sun: "#ffc700",
        mute: "#a4a4a4",
        cream: "#fffbef",
        brand: "#fe5200",
      },
      transitionTimingFunction: {
        "shed-out": "cubic-bezier(.14,1,.34,1)",
        "shed-in": "cubic-bezier(1,0,.65,.61)",
        "shed-page": "cubic-bezier(.43,.2,.02,1)",
        "shed-io": "cubic-bezier(.9,0,.1,1)",
      },
    },
  },
  plugins: [],
};

export default config;
