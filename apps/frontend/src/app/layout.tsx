import React from 'react';
import Providers from './providers';
import './globals.css';
import '../styles/globals.css';

import { Metadata } from 'next';
import { BRANDING } from '../config/branding';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: BRANDING.seo.title,
  description: BRANDING.seo.description,
  authors: [{ name: BRANDING.company.name }],
  icons: {
    icon: '/complyos-logo.jpg',
  },
  openGraph: {
    title: BRANDING.seo.title,
    description: BRANDING.seo.description,
    images: [{ url: BRANDING.seo.ogImage }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: BRANDING.seo.title,
    description: BRANDING.seo.description,
    images: [BRANDING.seo.ogImage],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full font-sans antialiased bg-bg-app text-black">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
