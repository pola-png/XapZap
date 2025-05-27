
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from "next/link"; // Keep Link in case redirect fails, but hide the button initially.

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/auth/sign-in');
    }, 3000); // Redirect after 3 seconds

    return () => clearTimeout(timer); // Cleanup the timer if the component unmounts
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="text-center space-y-6">
        <h1 className="text-6xl font-bold text-primary animate-pulse">XapZap</h1>
        <p className="text-lg text-muted-foreground">
          Welcome!
        </p>
        {/* Fallback link, visually hidden or very subtle if redirect is primary */}
        <Link href="/auth/sign-in" legacyBehavior>
          <a className="text-xs text-muted-foreground opacity-50 hover:opacity-100 transition-opacity mt-8">
            If you are not redirected, click here to sign in.
          </a>
        </Link>
      </div>
    </div>
  );
}

