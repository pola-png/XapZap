
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export default function RootPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is signed in, navigate to the home feed.
        // The home feed is also at '/', but rendered by src/app/(app)/page.tsx
        // Pushing to '/' ensures the router re-evaluates and picks the authenticated route.
        router.push('/');
        // It's important not to set loading to false here, as the redirect will take over.
        // If redirect doesn't happen immediately, page might flash welcome content.
        // However, for an authenticated user, the (app) layout should take precedence.
      } else {
        // No user is signed in, finished loading.
        setLoading(false);
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-lg text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // If not loading and no user (onAuthStateChanged called with null)
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="text-center space-y-6">
        <h1 className="text-6xl font-bold text-primary">XapZap</h1>
        <p className="text-lg text-muted-foreground">
          Welcome to XapZap! Connect, share, and discover.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/auth/sign-in">Get Started / Sign In</Link>
        </Button>
      </div>
    </div>
  );
}
