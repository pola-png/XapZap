import BottomNavigation from '@/components/app/BottomNavigation';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-grow pb-16 md:pb-0">
        {children}
      </main>
      <BottomNavigation />
    </div>
  );
}
