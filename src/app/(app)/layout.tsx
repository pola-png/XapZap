
// Simplified for testing
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ border: '2px solid green', padding: '15px', backgroundColor: 'lightgreen', marginTop: '10px' }}>
      <h2 style={{color: 'darkgreen', margin: 0}}>App Layout (Authenticated Area Test)</h2>
      {children}
    </div>
  );
}
