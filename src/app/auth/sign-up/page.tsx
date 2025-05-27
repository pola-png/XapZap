
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="text-center">
      <Link href="/" className="mb-8 text-4xl font-bold text-primary">
        XapZap
      </Link>
      <h1 className="text-2xl font-semibold mt-4">Sign Up Page Test</h1>
      <p className="text-muted-foreground">If you see this, the basic layout is working.</p>
      {/* <AuthForm mode="signup" /> */}
    </div>
  );
}
