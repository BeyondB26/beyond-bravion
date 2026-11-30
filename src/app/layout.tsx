import type { Metadata } from "next";
import localFont from "next/font/local";
import { brand } from "@/config/brand";
import { parseSiteOrigin } from "@/lib/env/site-origin";
import "./globals.css";

const heading = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
});
const body = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${brand.name} | Development preview`,
  description: brand.tagline,
  metadataBase: parseSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL),
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
