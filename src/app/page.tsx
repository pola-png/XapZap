
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function RootPage() {
  // This page should be a simple landing/welcome page.
  // It should NOT automatically redirect if we want authenticated users
  // to see the home feed at the same '/' path.
  // AuthForm.tsx handles redirecting to '/' after successful login/signup.
  // The (app) layout and its pages will then render for authenticated users at '/'.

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
