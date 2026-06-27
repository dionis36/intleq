/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Use the .dark class for precise theme toggling
  theme: {
    extend: {
      colors: {
        bg: {
          base: "var(--bg-base)",
          elevated: "var(--bg-elevated)"
        },
        text: {
          main: "var(--text-main)",
          muted: "var(--text-muted)"
        },
        border: {
          subtle: "var(--border-subtle)"
        },
        accent: {
          primary: "var(--accent-primary)",
          danger: "var(--accent-danger)"
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
