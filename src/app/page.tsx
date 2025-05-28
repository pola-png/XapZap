
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function RootPage() {
  const router = useRouter();
  // This state is to ensure useEffect runs once and makes a decision.
  // It doesn't directly control a "loading" UI element anymore.
  const [authCheckCompleted, setAuthCheckCompleted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user: FirebaseUser | null) => {
      if (user) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        router.push('/auth/sign-in');
      }
      setAuthCheckCompleted(true);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router]);

  // Render null while the auth check is happening or if authenticated.
  // If unauthenticated, the router.push() in useEffect will navigate away.
  // This avoids showing any "Verifying..." message.
  if (!authCheckCompleted || isAuthenticated) {
    return null;
  }
  
  // This part should ideally not be reached if router.push works,
  // but as a fallback, render null to avoid any flash of content.
  return null;
}
