import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./studio.css";
import { SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const site = siteUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f9fa" },
    { media: "(prefers-color-scheme: dark)", color: "#202124" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "GhanaMouth covers Ghana news, entertainment, lifestyle, sports, health, events, and practical guides like ECG prepaid top up, USSD codes, and exam checkers.",
  applicationName: SITE_NAME,
  keywords: [
    "GhanaMouth",
    "Ghana news",
    "Ghana entertainment",
    "Ghana sports",
    "Accra lifestyle",
    "Ghana events",
    "Ghana health",
    "ECG prepaid",
    "ECG prepaid code",
    "ECG top up",
    "buy ECG prepaid Ghana",
    "ECG prepaid USSD",
    "ECG Power App",
    "NEDCo prepaid purchase",
    "electricity bill payment Ghana",
    "USSD *714*22#",
    "eWale",
    "mobile money ECG",
    "MTN ECG prepaid",
    "Telecel ECG prepaid",
    "BECE checker",
    "BECE result checker",
    "BECE result checker PIN",
    "short code for BECE checker",
    "buy BECE checker online",
    "BECE checker code 2026",
    "how to buy BECE result checker with MoMo",
    "BECE results checker pins",
    "WASSCE checker",
    "WAEC BECE checker",
    "CSSPS BECE checker 2026",
  ],
  authors: [{ name: SITE_NAME, url: site }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "news",
  alternates: {
    canonical: "/",
    types: {
      "application/xml": `${site}/sitemap.xml`,
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_GH",
    url: site,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      "News, culture, sport, wellness, and practical Ghana how-to guides — edited for clarity.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      "News, culture, sport, wellness, and practical Ghana how-to guides — edited for clarity.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const graph = [organizationJsonLd(), websiteJsonLd()];

  return (
    <html lang="en-GH" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
        />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt" />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
