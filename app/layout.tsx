import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Syncopate } from "next/font/google";
import "./globals.css";

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const syncopate = Syncopate({
  subsets: ["latin"],
  variable: "--font-syncopate",
  weight: "700",
  display: "swap",
});

export const metadata: Metadata = {
  title: "B.Padel | Book Your Court",
  description:
    "Book indoor and outdoor padel courts with flexible hours and instant confirmation.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07090d",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${body.variable} ${syncopate.variable}`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}