
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/auth/sign-in');
    }, 100); // Automatically redirect after 100ms

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="text-center space-y-6">
        <h1 className="text-6xl font-bold text-primary">XapZap</h1>
        <p className="text-lg text-muted-foreground">
          Welcome!
        </p>
        {/* Fallback link in case redirect fails or is too fast to notice */}
        <Button variant="link" asChild className="mt-4 text-sm text-muted-foreground opacity-50">
            <Link href="/auth/sign-in">(Proceed to sign-in)</Link>
        </Button>
      </div>
    </div>
  );
}
