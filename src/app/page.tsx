
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function RootPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user: FirebaseUser | null) => {
      if (user) {
        setStatus('authenticated');
      } else {
        setStatus('unauthenticated');
      }
    });
    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []); // Empty dependency array: runs once on mount and cleans up on unmount

  useEffect(() => {
    // This effect handles redirection based on the status
    if (status === 'unauthenticated') {
      router.push('/auth/sign-in');
    }
    // If status is 'authenticated', this component will render null (see below).
    // The (app) route group at /src/app/(app)/page.tsx should then handle rendering the home feed.
    // If status is 'loading', it will show the loading message.
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0', padding: '20px', textAlign: 'center' }}>
        <p style={{ fontSize: '18px', color: '#333' }}>Verifying authentication...</p>
      </div>
    );
  }

  // If status is 'authenticated', render null to allow (app)/page.tsx to handle the root route.
  // If status is 'unauthenticated', the redirect effect above will navigate away,
  // so this null will only be briefly rendered if at all for that case.
  return null;
}
