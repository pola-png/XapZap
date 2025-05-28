
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

export default function RootPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is authenticated.
        // AuthForm.tsx redirects to '/', and this component rendering null
        // allows (app)/page.tsx (home feed) to handle the '/' route.
        setLoading(false);
      } else {
        // No user is signed in, redirect to sign-in page immediately
        // after client-side check.
        router.push('/auth/sign-in');
        // setLoading(false) // Not strictly needed here as redirect will occur
      }
    });

    return () => unsubscribe(); // Cleanup subscription
  }, [router]);

  // If loading is true, show loader.
  // If authenticated, loading becomes false, and this component will render null below.
  // If unauthenticated, the redirect in useEffect should occur.
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-2 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // If user is authenticated, loading is false, and we render null
  // to let the (app) group's page.tsx handle rendering for the '/' path.
  // If user was unauthenticated, they would have been redirected by the useEffect.
  return null;
}
