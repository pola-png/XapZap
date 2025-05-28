
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ border: '2px solid orange', padding: '15px', backgroundColor: 'lightgoldenrodyellow', marginTop: '10px' }}>
      <h2 style={{color: 'darkorange', margin: 0}}>Auth Layout Test Header</h2>
      {children}
    </div>
  );
}
