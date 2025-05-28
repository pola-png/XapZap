'use client'; // Keep client directive for consistency, though not strictly needed for this simple version

export default function RootPage() {
  return (
    <div style={{ padding: '20px', border: '2px solid blue', backgroundColor: 'lightcyan', marginTop: '10px' }}>
      <h1 style={{ color: 'blue', fontSize: '24px', margin: 0 }}>Root Page Test Content</h1>
      <p style={{ color: 'darkblue', marginTop: '5px' }}>If you see this, the basic page rendering is working.</p>
    </div>
  );
}
