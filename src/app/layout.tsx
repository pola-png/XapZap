import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
// import { Toaster } from '@/components/ui/toaster'; // Toaster remains commented out as per state before "Check issue..."

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'XapZap',
  description: 'Connect and share with XapZap',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} font-sans`}> {/* antialiased was removed during prior diagnosis */}
        {children}
        {/* <Toaster /> */} {/* Toaster remains commented out */}
      </body>
    </html>
  );
}
