
import type { Metadata } from 'next';
// import { Geist } from 'next/font/google'; // Temporarily remove custom font
import './globals.css';
// import { Toaster } from '@/components/ui/toaster'; // Temporarily remove Toaster

// const geistSans = Geist({
//   variable: '--font-geist-sans',
//   subsets: ['latin'],
// });

export const metadata: Metadata = {
  title: 'XapZap',
  description: 'Welcome to XapZap',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* <body className={`${geistSans.variable} font-sans`}> */}
      <body className="font-sans"> {/* Use system sans-serif font */}
        {children}
        {/* <Toaster /> */}
      </body>
    </html>
  );
}
