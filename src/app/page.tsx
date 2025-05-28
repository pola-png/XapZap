
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

export default function RootPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        router.push('/auth/sign-in');
      }
      setLoading(false);
    });

    return () => unsubscribe(); // Cleanup subscription
  }, [router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-2 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // If authenticated, this page has done its job by establishing auth state.
  // The actual home feed content is rendered by src/app/(app)/page.tsx for the '/' path
  // due to Next.js routing and layout groups.
  // So, we render null here to let the (app) group take over.
  if (isAuthenticated) {
    return null;
  }

  // If not authenticated and not loading, the useEffect should have redirected.
  // This return is a fallback, but typically shouldn't be reached if router.push works.
  return (
     <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-2 text-muted-foreground">Redirecting to sign-in...</p>
      </div>
  );
}
