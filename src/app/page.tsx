
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
// Firebase auth imports removed
// import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
// import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button'; // Keep Button for the link

export default function RootPage() {
  const router = useRouter();

  // Authentication checks and redirects removed.
  // This page will now be a simple welcome page.

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gradient-to-br from-primary/10 via-background to-secondary/20 text-center">
      <div className="space-y-6">
        <svg
          data-ai-logo
          className="mx-auto h-20 w-auto text-primary"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z"
          />
        </svg>
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
          Welcome to <span className="text-primary">XapZap</span>
        </h1>
        <p className="text-lg text-muted-foreground md:text-xl">
          Authentication is currently disabled for this prototype.
        </p>
        <p className="text-sm text-muted-foreground">
          You can navigate to the sign-in page to see the forms, but they won't perform real authentication.
        </p>
        <Button
          onClick={() => router.push('/auth/sign-in')}
          className="mt-6"
          size="lg"
        >
          Go to Sign In Page
        </Button>
         <Button
          variant="outline"
          onClick={() => router.push('/')} // Link to home (app) page
          className="mt-6 ml-4"
          size="lg"
        >
          Go to Home Feed (Simulated)
        </Button>
      </div>
    </main>
  );
}
