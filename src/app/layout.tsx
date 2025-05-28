
import type { Metadata } from 'next';
// import { Inter } from 'next/font/google'; // Keep custom fonts commented for now
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

// const inter = Inter({ subsets: ['latin'] }); // Keep custom fonts commented for now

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
      <head />
      {/* <body className={inter.className}> */}
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
