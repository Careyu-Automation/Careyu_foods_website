import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg)",
        foreground: "var(--fg)",
        card: "var(--card)",
        muted: "var(--muted)",
        line: "var(--line)",
        brand: {
          yellow: "#F9C21E",
          red: "#A8141E",
          ink: "#151210",
          cream: "#FFF9EE",
          mist: "#DCEBF7",
          lilac: "#ECDFF5",
        },
      },
      fontFamily: {
        sans: ["var(--font-primary)"],
        primary: ["var(--font-primary)"],
        secondary: ["var(--font-secondary)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        card: "24px",
      },
      boxShadow: {
        lift: "0 18px 50px -24px rgba(21, 18, 16, 0.45)",
        card: "0 1px 0 rgba(255,255,255,0.65) inset, 0 24px 50px -32px rgba(21,18,16,0.45)",
        glass: "0 12px 40px -18px rgba(21, 18, 16, 0.35)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "badge-pop": {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.35)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        marquee: "marquee 32s linear infinite",
        floaty: "floaty 6s ease-in-out infinite",
        "badge-pop": "badge-pop 420ms ease",
      },
    },
  },
  plugins: [animate],
};

export default config;
