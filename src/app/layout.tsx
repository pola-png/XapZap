
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import BottomNavigation from '@/components/app/BottomNavigation';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
});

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
    <html lang="en" suppressHydrationWarning className={`${inter.variable} font-sans scrollbar-hide`}>
      <head />
      <body>
        <div className="min-h-screen flex flex-col">
          <main className="flex-grow pb-16"> {/* Add margin-bottom to avoid overlap with BottomNav */}
            {children}
          </main>
          <BottomNavigation />
        </div>
        <Toaster />
      </body>
    </html>
  );
}

