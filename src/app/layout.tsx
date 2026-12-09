import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { TEMPLE_IDENTITY } from "@/lib/i18n";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${TEMPLE_IDENTITY.nameEn} | ${TEMPLE_IDENTITY.nameTe}`,
    template: `%s | ${TEMPLE_IDENTITY.nameEn}`,
  },
  description:
    "Official digital portal for Ayyappa Swamy Temple, Esukathageli (అయ్యప్ప స్వామి ఆలయం, ఇసుకతాగేలి), Venkatapuram, Andhra Pradesh 517520. Support temple construction, view transparent financial reports, pooja timings, Irumudi & Annadanam seva.",
  keywords: [
    "Ayyappa Swamy Temple Esukathageli",
    "Ayyappa Temple Esukathageli",
    "అయ్యప్ప స్వామి ఆలయం ఇసుకతాగేలి",
    "Ayyappa Temple near Venkatapuram",
    "Ayyappa Temple near Tirupati",
    "Esukathageli Temple Donation",
    "Irumudi Venkatapuram",
    "Annadanam Esukathageli",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "te_IN",
    alternateLocale: ["en_IN"],
    title: `${TEMPLE_IDENTITY.nameEn} | ${TEMPLE_IDENTITY.nameTe}`,
    description:
      "Swamiye Saranam Ayyappa — Support construction, inspect live transparent finances, pooja schedules, Irumudi, and Annadanam at Esukathageli.",
    siteName: TEMPLE_IDENTITY.nameEn,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["HinduTemple", "LocalBusiness", "Place"],
    name: `${TEMPLE_IDENTITY.nameEn} (${TEMPLE_IDENTITY.nameTe})`,
    alternateName: [
      "Ayyappa Temple Esukathageli",
      "అయ్యప్ప స్వామి ఆలయం ఇసుకతాగేలి",
    ],
    description:
      "Hindu devotional temple dedicated to Lord Ayyappa Swamy in Esukathageli, Venkatapuram, Andhra Pradesh, currently undergoing community-supported construction.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "MHF8+PVP, Village Temple, Esukathageli, Venkatapuram",
      addressLocality: "Esukathageli",
      addressRegion: "Andhra Pradesh",
      postalCode: "517520",
      addressCountry: "IN",
    },
    hasMap: TEMPLE_IDENTITY.googleMapsUrl,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.2",
      reviewCount: "25",
      bestRating: "5",
      worstRating: "1",
    },
  };

  return (
    <html lang="te" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Noto+Sans+Telugu:wght@400;500;600;700&family=Noto+Serif+Telugu:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#FAF4E8] text-[#2B180E] antialiased selection:bg-[#4A0E17] selection:text-[#FAF4E8]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
