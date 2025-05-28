
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase'; // Ensure this path is correct

export default function RootPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authenticatedUser, setAuthenticatedUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is signed in
        setAuthenticatedUser(user);
      } else {
        // User is signed out
        setAuthenticatedUser(null);
        router.push('/auth/sign-in');
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0' }}>
        <p style={{ fontSize: '18px', color: '#333' }}>Verifying authentication...</p>
      </div>
    );
  }

  if (authenticatedUser) {
    // If user is authenticated, this page component renders null,
    // allowing the (app) layout and its page.tsx to handle the '/' route.
    // The redirect to '/' after login is handled by AuthForm.tsx.
    return null;
  }

  // This part should ideally not be reached if unauthenticated and not loading,
  // as the onAuthStateChanged listener will redirect.
  // If for some reason router.push hasn't completed, show a fallback.
  return (
     <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0' }}>
        <p style={{ fontSize: '18px', color: '#333' }}>Redirecting to sign in...</p>
      </div>
  );
}
