import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Project EMPOWER - Anonymous Student Doubt Portal | CSC-399 Community Outreach',
  description: 'Anonymous doubt-resolution portal for school students (classes 6-10). Ask questions freely on Computer Basics, Cyber Safety, AI, and STEM Careers.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#4f46e5',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex flex-col antialiased bg-background text-foreground selection:bg-primary/20 selection:text-primary">
        <Navbar />
        <main className="flex-1 pb-24 sm:pb-12">
          {children}
        </main>
      </body>
    </html>
  );
}
