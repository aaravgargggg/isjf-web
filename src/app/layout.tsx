import type { Metadata } from "next";
import { Bodoni_Moda } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import FilmGrain from "@/components/effects/FilmGrain";
import PetalParticles from "@/components/effects/PetalParticles";
import CursorGlow from "@/components/effects/CursorGlow";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-bodoni",
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ISJF 2026 — Inter-School Jaipuria Fest",
  description:
    "A cinematic journey through six worlds of talent. ISJF 2026 at Seth M.R. Jaipuria School, Lucknow.",
  openGraph: {
    title: "ISJF 2026 — Inter-School Jaipuria Fest",
    description: "Where Talent Becomes Legacy",
    images: ["/images/isjf-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bodoni.variable} h-full`}>
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@800,700,500,400,300&f[]=switzer@400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full overflow-x-hidden bg-[#08090D] text-[#F5F7FA] antialiased">
        <SmoothScroll>
          <FilmGrain />
          <PetalParticles count={35} />
          <CursorGlow />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
