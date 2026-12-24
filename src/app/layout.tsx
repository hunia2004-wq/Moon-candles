import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteChrome from "./components/SiteChrome";
import { ActiveCandleProvider } from "./components/ActiveCandleContext";

import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, DEFAULT_OG_IMAGE } from '@/lib/seo'
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Handmade & Custom Photo Candles in Egypt`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_EG",
    images: [{ url: DEFAULT_OG_IMAGE }],
  },
   twitter: {
    card: "summary_large_image",
    images: [DEFAULT_OG_IMAGE],
  },
  other: {
    "darkreader-lock": "true",
  },
};

export const viewport: Viewport = {
  colorScheme: "only light",
  themeColor: "#efe3c4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={{ colorScheme: "only light", backgroundColor: "#efe3c4" }}
    >
      <head>
        <meta name="supported-color-schemes" content="light" />
      </head>
      <body
        className="min-h-full flex flex-col"
        style={{ backgroundColor: "#efe3c4" }}
      >
       
        <ActiveCandleProvider>
          <SiteChrome>{children}</SiteChrome>
        </ActiveCandleProvider>
      </body>
    </html>
  );
}