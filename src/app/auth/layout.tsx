
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      {/* Basic visible container for auth pages */}
      {/* <div className="text-center mb-4">
        <h1 className="text-2xl font-bold text-primary">Auth Section (Test)</h1>
      </div> */}
      {children}
    </div>
  );
}
