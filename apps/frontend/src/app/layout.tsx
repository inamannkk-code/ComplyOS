import React from 'react';
import Providers from './providers';
import '../styles/globals.css';

export const metadata = {
  title: 'ComplyOS - Practice Management OS',
  description: 'Enterprise Practice Management Operating System for Chartered Accountant Firms.',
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
