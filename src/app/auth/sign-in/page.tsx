
import AuthForm from "@/components/auth/AuthForm";
import Link from "next/link";

export default function SignInPage() {
  return (
    <>
      <Link href="/" className="mb-8 text-4xl font-bold text-primary">
        XapZap
      </Link>
      <AuthForm mode="signin" />
    </>
  );
}
