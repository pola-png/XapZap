
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link'; // Added Link import
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

export default function RootPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authenticatedUser, setAuthenticatedUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthenticatedUser(user);
      setLoading(false);

      if (!user) {
        // No user is signed in, redirect to sign-in after a very short delay
        const timer = setTimeout(() => {
          router.push('/auth/sign-in');
        }, 500); // 0.5 second delay
        return () => clearTimeout(timer);
      }
      // If user IS authenticated, AuthForm.tsx already redirected to '/',
      // and this component will render null (see below), allowing (app)/page.tsx to take over.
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

  // If user is authenticated, AuthForm would have already redirected to '/'
  // and the (app) layout should handle rendering the home feed for that path.
  // This RootPage component should not render its own UI for authenticated users at '/'.
  if (authenticatedUser) {
    return null;
  }

  // This content is for unauthenticated users before the redirect kicks in.
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="text-center space-y-6">
        <h1 className="text-6xl font-bold text-primary">XapZap</h1>
        <p className="text-lg text-muted-foreground">
          Welcome!
        </p>
        {/* Fallback link in case redirect fails */}
         <Link href="/auth/sign-in" className="text-sm text-primary hover:underline mt-4 inline-block opacity-50">
            Proceed to sign in
          </Link>
      </div>
    </div>
  );
}
