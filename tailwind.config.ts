import type { Config } from "tailwindcss";

// Brand color: cat-orange. The hsl(var(--…)) colors are defined in src/index.css.
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      screens: {
        // Phones held sideways: wide but very little height. Use as `phone-landscape:…`
        "phone-landscape": { raw: "(orientation: landscape) and (max-height: 550px)" },
        // Laptops and phones with little vertical space: EPK snap sections must still fit.
        short: { raw: "(max-height: 820px)" },
        xshort: { raw: "(max-height: 680px)" },
      },
      fontFamily: {
        sans: ["Montserrat", "sans-serif"],
        sceageus: ["Sceageus", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        muted: {
          foreground: "hsl(var(--muted-foreground))",
        },
        cat: {
          orange: "#D34303",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out forwards",
        marquee: "marquee 30s linear infinite",
        "marquee-slow": "marquee 60s linear infinite",
      },
    },
  },
} satisfies Config;
