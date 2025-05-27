
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Using a very distinct background and text color for diagnostics
    <div className="min-h-screen bg-blue-100 p-4">
      <h1 className="text-xl font-bold text-black">Auth Layout Test Area</h1>
      <p className="text-sm text-gray-700 mb-4">If you see this blue background and this text, the AuthLayout is rendering.</p>
      <div className="border border-red-500 p-2">
        {children}
      </div>
    </div>
  );
}
