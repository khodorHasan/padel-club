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

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://padel-club-red.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "B.Padel | Book Your Court",
  description:
    "Book indoor and outdoor padel courts with flexible hours and instant confirmation.",
  applicationName: "B.Padel",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    title: "B.Padel",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "B.Padel | Book Your Court",
    description: "Book padel courts and private coaching in Batroun.",
    url: SITE_URL,
    siteName: "B.Padel",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "B.Padel" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b5acb",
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
