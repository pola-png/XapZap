// This layout is part of the reset and will be rebuilt.
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-grow">
        {children}
      </main>
      {/* BottomNavigation would be re-added here later */}
    </div>
  );
}