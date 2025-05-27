
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import Link from "next/link";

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
        <h1 className="text-5xl font-bold text-primary animate-pulse">XapZap</h1>
        <p className="text-xl text-muted-foreground">
          Welcome! Redirecting to sign in...
        </p>
        <p className="max-w-md text-foreground/80">
          If you are not redirected automatically, please click the button below.
        </p>
        <div className="mt-8">
          <Link href="/auth/sign-in">
            <Button size="lg" className="shadow-lg hover:shadow-xl transition-shadow">
              Proceed to Sign In
            </Button>
          </Link>
        </div>
      </div>
      <footer className="absolute bottom-8 text-sm text-muted-foreground">
        Firebase Studio & App Prototyper
      </footer>
    </div>
  );
}
