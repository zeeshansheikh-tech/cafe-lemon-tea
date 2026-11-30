import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cafe Lemon Tea",
  description: "Cafe Lemon Tea. Health is wealth.",
  icons: { icon: "/hero/brand.webp" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
