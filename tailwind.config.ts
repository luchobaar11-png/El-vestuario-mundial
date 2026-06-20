import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // EL VESTUARIO — Paleta oficial extraída del logo
        vm: {
          // Fondos
          black:    "#0D0D0D",   // Negro del logo — fondo principal
          dark:     "#141414",   // Fondo cards oscuro
          card:     "#1A1A1A",   // Card surface
          cardHov:  "#222222",   // Card hover
          border:   "#2A2A2A",   // Bordes sutiles
          // Naranja marca
          orange:   "#E8470A",   // Naranja primario del logo
          orangeHov:"#FF5500",   // Naranja hover / más brillante
          orangeDk: "#C23D08",   // Naranja oscuro / sombra
          orangeLt: "#FF6B2B",   // Naranja claro / highlight
          // Blancos
          white:    "#FFFFFF",   // Blanco puro
          offWhite: "#F0F0F0",   // Blanco suave
          // Grises
          gray:     "#888888",   // Texto secundario
          grayMid:  "#555555",   // Texto terciario
          grayDk:   "#333333",   // Bordes más visibles
          // Funcionales
          success:  "#22C55E",
          danger:   "#EF4444",
          warning:  "#F59E0B",
          info:     "#3B82F6",
        }
      },
      fontFamily: {
        sans:    ["Inter", "system-ui", "sans-serif"],
        display: ["Inter", "system-ui", "sans-serif"],
        // Para el wordmark del logo — condensed bold
        condensed: ["'Inter'", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        // Gradientes de marca
        "brand-gradient":   "linear-gradient(135deg, #E8470A 0%, #FF5500 50%, #C23D08 100%)",
        "brand-subtle":     "linear-gradient(135deg, #E8470A22 0%, #00000000 100%)",
        "hero-gradient":    "radial-gradient(ellipse at 50% 0%, #1A0A00 0%, #0D0D0D 70%)",
        "card-gradient":    "linear-gradient(180deg, #1A1A1A 0%, #141414 100%)",
        "orange-glow":      "radial-gradient(circle, #E8470A33 0%, transparent 70%)",
        "dark-gradient":    "linear-gradient(180deg, #0D0D0D 0%, #141414 100%)",
      },
      boxShadow: {
        "card":        "0 2px 16px rgba(0,0,0,0.6)",
        "card-hover":  "0 4px 24px rgba(0,0,0,0.8)",
        "orange":      "0 0 24px rgba(232,71,10,0.4)",
        "orange-lg":   "0 0 48px rgba(232,71,10,0.3)",
        "orange-sm":   "0 0 12px rgba(232,71,10,0.3)",
        "inset-top":   "inset 0 1px 0 rgba(255,255,255,0.05)",
      },
      animation: {
        "fade-in":     "fadeIn 0.25s ease-out",
        "slide-up":    "slideUp 0.35s ease-out",
        "slide-down":  "slideDown 0.25s ease-out",
        "pulse-orange":"pulseOrange 2s ease-in-out infinite",
        "glow":        "glow 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn:      { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp:     { "0%": { opacity: "0", transform: "translateY(20px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        slideDown:   { "0%": { opacity: "0", transform: "translateY(-10px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        pulseOrange: { "0%,100%": { boxShadow: "0 0 12px rgba(232,71,10,0.3)" }, "50%": { boxShadow: "0 0 32px rgba(232,71,10,0.6)" } },
        glow:        { "0%,100%": { opacity: "0.6" }, "50%": { opacity: "1" } },
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.25rem",
      },
    },
  },
  plugins: [],
};
export default config;
