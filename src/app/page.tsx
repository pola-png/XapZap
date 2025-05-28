
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function RootPage() {
  const router = useRouter();
  // This state determines if we are still waiting for the initial auth state.
  const [verifyingAuth, setVerifyingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is signed in.
        // AuthForm would have redirected to '/', and this page rendering null
        // allows (app)/page.tsx to take over for the '/' route.
        setVerifyingAuth(false); // Stop showing "Verifying..."
      } else {
        // User is signed out or not yet signed in.
        // Redirect to the sign-in page.
        router.push('/auth/sign-in');
        // We are navigating away, so setVerifyingAuth(false) might not be strictly necessary here,
        // but it's good practice if the navigation was conditional.
        // For this direct redirect, the component will unmount.
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router]);

  if (verifyingAuth) {
    // Show this message while waiting for onAuthStateChanged to determine auth state.
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0', padding: '20px', textAlign: 'center' }}>
        <p style={{ fontSize: '18px', color: '#333' }}>Verifying authentication and preparing your experience...</p>
      </div>
    );
  }

  // If not verifyingAuth (meaning onAuthStateChanged has confirmed a user is authenticated),
  // render null. This allows the (app) route group to handle the '/' path for the home feed.
  return null;
}
