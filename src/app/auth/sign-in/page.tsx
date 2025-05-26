import AuthForm from "@/components/auth/AuthForm";
import Link from "next/link";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background to-secondary p-4">
      <Link href="/" className="mb-8 text-4xl font-bold text-primary">
        XapZap
      </Link>
      <AuthForm mode="signin" />
    </div>
  );
}
