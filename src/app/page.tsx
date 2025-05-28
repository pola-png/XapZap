
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase'; // Ensure this path is correct

export default function RootPage() {
  const router = useRouter();
  const [authStatus, setAuthStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setAuthStatus('authenticated');
      } else {
        setAuthStatus('unauthenticated');
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []); // router is not a direct dependency for onAuthStateChanged listener setup

  useEffect(() => {
    // This effect handles redirection based on authStatus
    if (authStatus === 'unauthenticated') {
      router.push('/auth/sign-in');
    }
    // If authStatus is 'authenticated', we do nothing here,
    // this component will render null, and (app)/page.tsx handles the UI.
  }, [authStatus, router]);

  if (authStatus === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0' }}>
        <p style={{ fontSize: '18px', color: '#333' }}>Verifying authentication...</p>
      </div>
    );
  }

  if (authStatus === 'authenticated') {
    // If user is authenticated, AuthForm.tsx already redirected to '/'.
    // This component rendering null allows (app)/page.tsx to render the home feed.
    return null;
  }

  // If authStatus is 'unauthenticated', the router.push above should be navigating.
  // This is a fallback display while the redirect happens or if it's blocked.
  // Showing the loader is better than flashing "Redirecting..."
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0' }}>
      <p style={{ fontSize: '18px', color: '#333' }}>Verifying authentication...</p>
    </div>
  );
}
