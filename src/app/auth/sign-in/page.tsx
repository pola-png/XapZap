
import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm"; // Added import

export default function SignInPage() {
  return (
    <div className="text-center w-full max-w-md"> {/* Ensured AuthForm has a container */}
      <Link href="/" className="mb-8 text-4xl font-bold text-primary">
        XapZap
      </Link>
      {/* The AuthForm was previously commented out or removed during blank page diagnosis. Restoring it. */}
      <AuthForm mode="signin" />
    </div>
  );
}
