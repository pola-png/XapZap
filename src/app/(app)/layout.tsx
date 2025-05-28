
// Simplified for testing
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      <header className="bg-blue-600 p-4 text-white">
        <h1 className="text-xl">XapZap (App View - Test)</h1>
      </header>
      <main className="flex-grow p-4">
        {children}
      </main>
      <footer className="bg-gray-200 p-4 text-center text-sm">
        App Footer (Test)
      </footer>
    </div>
  );
}
