import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import "./studio.css";
import { SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const site = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "GhanaMouth covers news, entertainment, lifestyle, sports, health, and events — clear stories from Ghana.",
  applicationName: SITE_NAME,
  keywords: [
    "GhanaMouth",
    "Ghana news",
    "Ghana entertainment",
    "Ghana sports",
    "Accra lifestyle",
    "Ghana events",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_GH",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: "News, culture, sport, and wellness — edited for clarity.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: "News, culture, sport, and wellness — edited for clarity.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`,
          }}
        />
      </head>
      <body className={geist.className}>{children}</body>
    </html>
  );
}
