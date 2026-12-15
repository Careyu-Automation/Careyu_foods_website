import localFont from "next/font/local";
import { Inter, Poppins } from "next/font/google";

export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "block",
  adjustFontFallback: false,
});

export const inter = Inter({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-inter",
  display: "block",
  adjustFontFallback: false,
  preload: false,
});

export const dejaVuMono = localFont({
  src: "../fonts/DejaVuSansMono-Bold.ttf",
  weight: "700",
  style: "normal",
  variable: "--font-dejavu",
  display: "block",
  adjustFontFallback: false,
});

export const fontVariables = `${poppins.variable} ${inter.variable} ${dejaVuMono.variable}`;
