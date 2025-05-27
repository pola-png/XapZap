
'use client';

import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';

import { auth } from '@/lib/firebase'; // Import Firebase auth instance
import { sendPasswordResetEmail } from 'firebase/auth';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Mail, ArrowLeft, Loader2, AlertTriangle } from "lucide-react";

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
});

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formMessage, setFormMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: z.infer<typeof forgotPasswordSchema>) {
    setIsLoading(true);
    setFormMessage(null);
    
    try {
      await sendPasswordResetEmail(auth, values.email);
      setFormMessage({ type: 'success', message: `If an account exists for ${values.email}, a password reset link has been sent. Please check your inbox (and spam folder).` });
      // form.reset(); // Optionally reset the form
    } catch (error: any) {
      console.error("Password Reset Error:", error);
      let errorMessage = 'An unexpected error occurred. Please try again.';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No user found with this email address.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'The email address is not valid.';
      }
      // Firebase often sends a generic "user-not-found" even if email is valid but not registered to prevent email enumeration.
      // So, often it's better to give a generic success message regardless, to avoid leaking info about registered emails.
      // For this prototype, we'll show specific errors for clarity, but in production consider a generic success message.
      setFormMessage({ type: 'error', message: errorMessage });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md shadow-xl bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-primary">
          Reset Your Password
        </CardTitle>
        <CardDescription className="text-center text-muted-foreground">
          Enter your email address and we'll send you a link to get back into your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {formMessage && (
              <Alert variant={formMessage.type === 'error' ? 'destructive' : 'default'} className={formMessage.type === 'success' ? 'border-green-500 text-green-700 dark:border-green-600 dark:text-green-400 [&>svg]:text-green-500 dark:[&>svg]:text-green-600' : ''}>
                {formMessage.type === 'success' ? <Mail className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                <AlertTitle>{formMessage.type === 'success' ? 'Check Your Email' : 'Error'}</AlertTitle>
                <AlertDescription>{formMessage.message}</AlertDescription>
              </Alert>
            )}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      {...field}
                      disabled={isLoading}
                      className="h-11"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full h-11" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="mr-2 h-4 w-4" />
                  Send Password Reset Link
                </>
              )}
            </Button>
          </form>
        </Form>
        <div className="mt-6 text-center">
          <Button
            variant="link"
            className="p-0 h-auto font-semibold text-primary group"
            onClick={() => !isLoading && router.push('/auth/sign-in')}
            type="button"
            disabled={isLoading}
          >
            <ArrowLeft className="mr-1 h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Back to Sign In
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
