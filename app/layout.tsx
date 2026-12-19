import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import { AppProviders } from "@/components/providers";
import { CustomCursor, PageLoader, ScrollProgress, SmoothScroll } from "@/components/motion/chrome";
import { fontVariables } from "@/lib/fonts";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: "CAREYU FOODS – Relish on us.", template: "%s · CAREYU FOODS" },
  description: "We bring premium foods from across the globe to India’s shelves, making world-class flavours accessible to everyone.",
  openGraph: {
    title: "CAREYU FOODS",
    description: siteConfig.description,
    locale: "en_IN",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.theme==="dark"||(!localStorage.theme&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <AppProviders>
          <SmoothScroll>
            <PageLoader />
            <ScrollProgress />
            <CustomCursor />
            {children}
          </SmoothScroll>
        </AppProviders>
        <Analytics />
      </body>
    </html>
  );
}
