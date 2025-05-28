// import type { Metadata } from 'next'; // Temporarily remove
import './globals.css'; // Still needed for Tailwind base

// export const metadata: Metadata = { // Temporarily remove
//   title: 'XapZap',
//   description: 'Welcome to XapZap',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" style={{ backgroundColor: 'lightyellow' }}>
      <body style={{ margin: 0, padding: 0, color: 'black', fontFamily: 'sans-serif', minHeight: '100vh' }}>
        <div style={{ padding: '20px', border: '2px solid red', backgroundColor: 'rgba(255,0,0,0.05)' }}>
          <h1 style={{ color: 'red', borderBottom: '1px solid red', paddingBottom: '10px', margin: 0 }}>Root Layout Test Header</h1>
          {children}
        </div>
      </body>
    </html>
  );
}
