/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        // MIRCHI brand tokens
        surface: "#131313",
        "surface-dim": "#0e0e0e",
        "surface-bright": "#3a3939",
        "surface-container-lowest": "#0a0a0a",
        "surface-container-low": "#1c1b1b",
        "surface-container": "#201f1f",
        "surface-container-high": "#2a2a2a",
        "surface-container-highest": "#353534",
        "on-surface": "#e5e2e1",
        "on-surface-variant": "#a8a5a4",
        outline: "#5d3f3c",
        "outline-variant": "#3a2c2a",
        primary: "#ffb4ab",
        "primary-container": "#e31e24",
        "on-primary-container": "#fffafa",
        "mirchi-red": "#e31e24",
        "mirchi-red-dark": "#c00014",
        // Shadcn fallbacks (will be unused but keep structure intact)
        background: "#131313",
        foreground: "#e5e2e1",
        card: { DEFAULT: "#201f1f", foreground: "#e5e2e1" },
        popover: { DEFAULT: "#201f1f", foreground: "#e5e2e1" },
        secondary: { DEFAULT: "#2a2a2a", foreground: "#e5e2e1" },
        muted: { DEFAULT: "#1c1b1b", foreground: "#a8a5a4" },
        accent: { DEFAULT: "#2a2a2a", foreground: "#e5e2e1" },
        destructive: { DEFAULT: "#e31e24", foreground: "#fffafa" },
        border: "rgba(255,255,255,0.08)",
        input: "rgba(255,255,255,0.08)",
        ring: "#e31e24",
      },
      fontFamily: {
        display: ["Syne", "sans-serif"],
        body: ["Manrope", "sans-serif"],
        sans: ["Manrope", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["clamp(56px, 12vw, 144px)", { lineHeight: "100%", letterSpacing: "-0.04em", fontWeight: "800" }],
        "display-lg": ["clamp(40px, 8vw, 96px)", { lineHeight: "100%", letterSpacing: "-0.04em", fontWeight: "800" }],
        "headline-lg": ["clamp(32px, 5vw, 56px)", { lineHeight: "110%", letterSpacing: "-0.02em", fontWeight: "700" }],
        "headline-md": ["clamp(24px, 3vw, 32px)", { lineHeight: "120%", fontWeight: "700" }],
        "label-bold": ["12px", { lineHeight: "100%", letterSpacing: "0.12em", fontWeight: "700" }],
      },
      borderRadius: {
        none: "0",
        sm: "2px",
        DEFAULT: "4px",
        md: "4px",
        lg: "8px",
        xl: "12px",
      },
      spacing: {
        gutter: "24px",
        "section-gap": "120px",
        "section-gap-sm": "64px",
      },
      maxWidth: {
        container: "1440px",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        glow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(227,30,36,0.0)" },
          "50%": { boxShadow: "0 0 32px 4px rgba(227,30,36,0.4)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        glow: "glow 2s ease-in-out infinite",
        "fade-up": "fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "fade-in": "fade-in 0.5s ease forwards",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
