import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AUREN RESIDENCES | One Line. An Entire Home.",
  description:
    "Architectural coastal sanctuaries sculpted from Roman travertine, motorized acoustic glass, and infinite Mediterranean horizons.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#B89362]/30 selection:text-[#1D1B18]">
        {children}
      </body>
    </html>
  );
}
