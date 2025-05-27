import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function RootPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-bold text-primary animate-pulse">XapZap</h1>
        <p className="text-xl text-muted-foreground">
          Welcome to a fresh start!
        </p>
        <p className="max-w-md text-foreground/80">
          The application has been reset to a minimal state. We can now rebuild features incrementally.
        </p>
        <div className="mt-8">
          <Link href="/auth/sign-in">
            <Button size="lg" className="shadow-lg hover:shadow-xl transition-shadow">
              Proceed to Sign In (Placeholder)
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