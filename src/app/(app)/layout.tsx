
// The BottomNavigation has been moved to the RootLayout (/src/app/layout.tsx)
// This layout now primarily just renders its children, assuming the app shell is global.
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
