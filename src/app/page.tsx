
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
      // If there IS a user, AuthForm already redirected to '/'.
      // The rendering logic below will return null, allowing (app)/page.tsx to render.
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <p className="text-gray-700 text-lg">Loading authentication...</p>
      </div>
    );
  }

  if (user) {
    // User is authenticated. AuthForm already redirected them to '/'.
    // This component renders nothing, allowing src/app/(app)/page.tsx to handle the '/' route.
    return null;
  }

  // If not loading and no user, a redirect to /auth/sign-in is in progress or has been initiated by the useEffect.
  // This message will be shown briefly.
  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <p className="text-gray-700 text-lg">Redirecting to sign-in...</p>
    </div>
  );
}
