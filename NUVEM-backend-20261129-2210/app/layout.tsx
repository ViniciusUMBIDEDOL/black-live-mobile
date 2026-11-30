import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BlackLiveMobili",
  description: "Celulares na nuvem para LIVE no TikTok Shop",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
