
import BottomNavigation from '@/components/app/BottomNavigation';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-grow pb-16"> {/* Add padding-bottom to avoid overlap with BottomNavigation */}
        {children}
      </main>
      <BottomNavigation />
    </div>
  );
}
