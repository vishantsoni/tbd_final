import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import React from 'react';
import '../src/index.css';
import { Providers } from './providers';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#061B3A',
};

export const metadata: Metadata = {
  title: 'TBD Wellness – COREAA™ Daily Vitality & Clinical Nutrition',
  description:
    'Shop COREAA™ Daily Vitality by TBD Wellness—11 lab-tested compounds in an Aluminium Foil Strip for sustained daily energy, focus, and immunity.',
  keywords: [
    'TBD Wellness',
    'COREAA Daily Vitality',
    'clinical nutraceuticals India',
    'L-Arginine',
    'L-Citrulline',
    'Ashwagandha',
    'Astaxanthin',
    'Magnesium Bisglycinate',
    'COA verified supplement',
    'wellness journal',
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    siteName: 'TBD Wellness',
    locale: 'en_IN',
    title: 'TBD Wellness – COREAA™ Daily Vitality & Clinical Nutrition',
    description:
      'Shop COREAA™ Daily Vitality by TBD Wellness—11 lab-tested compounds in an Aluminium Foil Strip for sustained daily energy, focus, and immunity.',
    images: [{ url: '/assets/aistudio/coreaa_11_compounds_hd.webp' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TBD Wellness – COREAA™ Daily Vitality & Clinical Nutrition',
    description:
      'Shop COREAA™ Daily Vitality by TBD Wellness—11 lab-tested compounds in an Aluminium Foil Strip for sustained daily energy, focus, and immunity.',
    images: ['/assets/aistudio/coreaa_11_compounds_hd.webp'],
  },
};

const BASELINE_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'TBD Wellness',
      description:
        'Clinical-grade nutraceuticals with disclosed milligram dosages, ISO 17025 batch verification, and Aluminium Foil Strip packaging.',
    },
    {
      '@type': 'WebSite',
      name: 'TBD Wellness',
      inLanguage: 'en-IN',
    },
    {
      '@type': 'Product',
      name: 'COREAA™ Daily Vitality (1 × 10 Coated Tablets)',
      sku: 'TBD-CR-001',
      description:
        '11-compound daily nutraceutical formula uniting amino acids, Panax Ginseng, Ashwagandha, Astaxanthin, Lycopene, Zinc, Selenium, and Magnesium Bisglycinate in an Aluminium Foil Strip.',
      brand: {
        '@type': 'Brand',
        name: 'TBD Wellness',
      },
      image: '/assets/aistudio/coreaa_11_compounds_hd.webp',
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: '270',
        availability: 'https://schema.org/InStock',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.4',
        reviewCount: '3420',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(BASELINE_JSON_LD) }}
        />
      </head>
      <body className="bg-[#F9F9FF] text-[#061B3A] antialiased selection:bg-[#E9F6FD] selection:text-[#075CA8]">
        <div id="root">
          <Providers>{children}</Providers>
        </div>
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
