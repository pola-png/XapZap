
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function RootPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Only attempt to redirect once the loading phase is complete
    if (!loading) {
      if (!user) {
        // If there's no user and loading is done, redirect to sign-in
        router.push('/auth/sign-in');
      }
      // If there IS a user, we do nothing here. AuthForm already redirected to '/'.
      // The rendering logic below will return null, allowing (app)/page.tsx to render.
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0', color: '#333', fontFamily: 'sans-serif', fontSize: '1.2rem' }}>
        Loading authentication...
      </div>
    );
  }

  if (user) {
    // User is authenticated. AuthForm already redirected to '/'.
    // This component should render nothing to allow the (app) group's page.tsx to handle the '/' route.
    return null;
  }

  // If not loading and no user, a redirect to /auth/sign-in is in progress or has been initiated.
  // Rendering null or a minimal message here is fine as the redirect should take over.
  // This prevents a flash of "Welcome" content if the redirect is quick.
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0', color: '#333', fontFamily: 'sans-serif', fontSize: '1.2rem' }}>
      Redirecting to sign-in...
    </div>
  );
}
