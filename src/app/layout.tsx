import type { Metadata, Viewport } from 'next';
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Project EMPOWER - Anonymous Student Doubt Portal | CSC-399 Community Outreach',
  description:
    'Anonymous doubt-resolution portal for school students (classes 6-10). Ask questions freely on Computer Basics, Cyber Safety, AI, and STEM Careers.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F4EE' },
    { media: '(prefers-color-scheme: dark)', color: '#141311' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('empower_theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var meta = document.querySelector('meta[name="color-scheme"]');
                  var root = document.documentElement;
                  if (saved === 'dark') {
                    root.classList.add('dark');
                    root.classList.remove('light');
                    if (meta) meta.content = 'dark';
                  } else if (saved === 'light') {
                    root.classList.add('light');
                    root.classList.remove('dark');
                    if (meta) meta.content = 'light';
                  } else {
                    root.classList.remove('light');
                    if (prefersDark) {
                      root.classList.add('dark');
                    } else {
                      root.classList.remove('dark');
                    }
                    if (meta) meta.content = 'light dark';
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-dvh flex flex-col font-sans antialiased bg-background text-foreground selection:bg-primary/20 selection:text-primary">
        <Navbar />
        <main className="flex-1 pb-24 sm:pb-12">{children}</main>
      </body>
    </html>
  );
}
