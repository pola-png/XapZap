
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase'; // Ensure this path is correct
import { Loader2 } from 'lucide-react';

export default function RootPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        // No redirect from here if authenticated; AuthForm redirects to /
        // and this component rendering null will let (app)/page.tsx handle it.
      } else {
        setIsAuthenticated(false);
        // Only redirect if not already on an auth page to prevent loops
        // This check might be overly cautious if this page is strictly for '/'
        if (!window.location.pathname.startsWith('/auth')) {
          router.push('/auth/sign-in');
        }
      }
      setLoading(false);
    });

    return () => unsubscribe(); // Cleanup subscription on unmount
  }, [router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-slate-100">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
        <p className="mt-2 text-slate-600">Verifying authentication...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    // User is authenticated. AuthForm.tsx already redirected to '/'.
    // The (app) layout group is responsible for rendering the home feed for the '/' path.
    // This component rendering null allows src/app/(app)/page.tsx to take over.
    return null;
  }

  // If not authenticated and not loading, useEffect should have already initiated redirect.
  // This rendering is a fallback or for the brief moment before redirect fully completes.
  // This part should ideally not be visible for long, if at all.
  return (
     <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-slate-100">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
        <p className="mt-2 text-slate-600">Redirecting to sign-in...</p>
      </div>
  );
}
