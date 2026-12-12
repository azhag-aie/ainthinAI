import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { Providers } from '../src/components/Providers';
import './globals.css';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? '';
const basePath =
  !rawBasePath || rawBasePath === '/'
    ? ''
    : `/${rawBasePath.replace(/^\/+|\/+$/g, '')}`;

export const metadata: Metadata = {
  title: 'Ainthinai — 3D Sangam Literary Atlas & Knowledge Graph',
  description:
    'An interactive 3D spatial-semantic explorer of classical Tamil Sangam Akam and Puram poetry, Ancient Tamilakam paleocoastlines, Tolkāppiyam poetic linting, and Just-Intonation Paṇ soundscapes.',
  referrer: 'strict-origin-when-cross-origin',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' fill='%23F7F3EA'/%3E%3Cpolygon points='8,2 14,13.5 2,13.5' fill='%238C3B1F'/%3E%3C/svg%3E",
  },
  openGraph: {
    title: 'Ainthinai — 3D Sangam Literary Atlas & Knowledge Graph',
    description:
      'Explore Ancient Tamilakam 3D relief terrain, Sangam poetry knowledge graphs, Uḷḷuṟai allegories, and Tolkāppiyam poetics.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F7F3E8',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+Tamil:wght@400;500;600&family=Noto+Serif+Tamil:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-ink antialiased selection:bg-accent/15 selection:text-ink">
        <Script
          src={`${basePath}/theme-init.js`}
          strategy="beforeInteractive"
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
