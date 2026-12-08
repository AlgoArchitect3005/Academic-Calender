/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-main)"],
        mono: ["var(--font-code)"],
      },
      colors: {
        // Brand
        primary: "var(--primary)",
        "primary-2": "var(--primary-2)",
        "primary-dark": "var(--primary-dark)",
        "primary-soft": "var(--primary-soft)",

        // Surfaces
        "card-bg": "var(--card-bg)",
        surface: "var(--surface)",
        "surface-solid": "var(--surface-solid)",
        "surface-muted": "var(--surface-muted)",

        // Borders
        border: "var(--border)",
        "border-soft": "var(--border-soft)",

        // Text
        text: "var(--text)",
        "text-2": "var(--text-2)",
        "text-muted": "var(--text-muted)",
        "text-soft": "var(--text-soft)",

        // Semantic
        success: "var(--success)",
        danger: "var(--danger)",
        warning: "var(--warning)",
        info: "var(--info)",
      },
      borderRadius: {
        xl: "var(--radius-xl)",
        lg: "var(--radius-lg)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
        xs: "var(--radius-xs)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        soft: "var(--shadow-soft)",
        primary: "var(--shadow-primary)",
        hover: "var(--shadow-hover)",
      },
      width: {
        sidebar: "var(--sidebar-width)",
      },
      height: {
        navbar: "var(--navbar-height)",
      },
    },
  },
  plugins: [],
};