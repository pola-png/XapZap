import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
// import { Toaster } from '@/components/ui/toaster'; // Temporarily removed for diagnosis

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
      <body className={`${geistSans.variable} font-sans`}> {/* Removed antialiased for diagnosis */}
        {children}
        {/* <Toaster /> */} {/* Temporarily removed for diagnosis */}
      </body>
    </html>
  );
}
