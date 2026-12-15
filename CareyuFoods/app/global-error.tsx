"use client";

import { poppins } from "@/lib/fonts";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html>
        <body className={poppins.className} style={{ background: "#FFF9EE", color: "#151210", padding: 48 }}>
        <h1>CAREYU FOODS</h1>
        <p>The app hit an unexpected error.</p>
        <button onClick={reset}>Try again</button>
      </body>
    </html>
  );
}
