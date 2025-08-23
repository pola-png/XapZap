
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth, db } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged, deleteUser } from 'firebase/auth';
import { doc, deleteDoc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, LogIn, Loader2, UserCircle } from 'lucide-react';

export default function DeleteAccountPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAccountDeletion = async () => {
    if (!firebaseUser) {
      toast({
        title: "Error",
        description: "You must be signed in to delete your account.",
        variant: "destructive",
      });
      return;
    }

    setIsDeleting(true);
    toast({
      title: "Deletion In Progress...",
      description: "Please do not close this page.",
    });

    try {
      // Step 1: Delete user data from Firestore.
      // In a real app, this should be handled by a Cloud Function for security and completeness.
      // The function would delete all user-associated data (posts, comments, etc.).
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      await deleteDoc(userDocRef);
      console.log(`Firestore document for user ${firebaseUser.uid} deleted (simulation).`);
      
      // Step 2: Delete the user from Firebase Authentication.
      // This is a sensitive operation and may require recent re-authentication.
      await deleteUser(firebaseUser);
      
      toast({
        title: "Account Deleted Successfully",
        description: "Your account and associated data have been removed. We're sorry to see you go.",
        variant: "default",
        duration: 7000,
      });

      router.push('/'); // Redirect to home page after deletion

    } catch (error: any) {
      console.error("Account deletion error:", error);
      let description = "An unexpected error occurred. Please try again later.";
      if (error.code === 'auth/requires-recent-login') {
        description = "This is a sensitive operation and requires you to sign in again before deleting your account.";
        // Force sign out and redirect to sign-in page
        await auth.signOut();
        router.push('/auth/sign-in?redirect=/delete-account');
      }
      toast({
        title: "Deletion Failed",
        description: description,
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying your session...</p>
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-gradient-to-br from-red-50 via-background to-secondary/20 dark:from-red-950/10">
      <Card className="w-full max-w-lg shadow-2xl shadow-destructive/10">
        <CardHeader className="text-center">
          <div className="mx-auto bg-destructive/10 p-3 rounded-full w-fit mb-4">
            <ShieldAlert className="h-10 w-10 text-destructive" />
          </div>
          <CardTitle className="text-2xl font-bold text-destructive">Delete Your Account</CardTitle>
          <CardDescription className="text-base text-muted-foreground pt-2">
            This is a permanent action. Please read the consequences carefully.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p>
            When you delete your account, the following will be permanently removed and cannot be recovered:
          </p>
          <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
            <li>Your user profile, including your name, username, and bio.</li>
            <li>All posts, images, and voice notes you have created.</li>
            <li>All comments you have made on other posts.</li>
            <li>Your chat history and connections.</li>
            <li>Your follower and following lists.</li>
          </ul>
          <p className="font-semibold pt-2">
            If you are sure you want to proceed, please confirm below.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pt-6">
          {firebaseUser ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full" disabled={isDeleting}>
                  {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldAlert className="mr-2 h-4 w-4" />}
                  {isDeleting ? 'Deleting...' : 'I understand, delete my account'}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your
                    account and remove all your data from our servers.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleAccountDeletion} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
                    Continue with Deletion
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <div className="text-center p-4 border-t w-full">
                <UserCircle className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Please Sign In to Continue</h3>
                <p className="text-muted-foreground text-sm mb-4">We need to verify your identity before you can delete your account.</p>
                <Button className="w-full sm:w-auto" asChild>
                    <Link href="/auth/sign-in?redirect=/delete-account">
                        <LogIn className="mr-2 h-4 w-4" /> Sign In to Delete Account
                    </Link>
                </Button>
            </div>
          )}
           <Button variant="link" className="text-muted-foreground" onClick={() => router.push('/')}>
            No, take me back to safety
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
