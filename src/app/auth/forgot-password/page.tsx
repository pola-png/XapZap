
'use client';

// import * as z from 'zod'; // Zod removed
// import { zodResolver } from '@hookform/resolvers/zod'; // Zod removed
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';

// Firebase auth imports removed
// import { auth } from '@/lib/firebase'; 
// import { sendPasswordResetEmail } from 'firebase/auth';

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

// Zod schema removed
// const forgotPasswordSchema = z.object({
//   email: z.string().email({ message: 'Invalid email address.' }),
// });

type ForgotPasswordFormValues = {
  email: string;
};

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formMessage, setFormMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const form = useForm<ForgotPasswordFormValues>({
    // resolver: zodResolver(forgotPasswordSchema), // Resolver removed
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: ForgotPasswordFormValues) {
    setIsLoading(true);
    setFormMessage(null);
    
    console.log("Password reset requested for (authentication disabled):", values.email);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate async operation

    // Simulate success
    setFormMessage({ type: 'success', message: `If an account existed for ${values.email}, a password reset link would have been sent (simulation - authentication disabled).` });
    // form.reset(); // Optionally reset the form
    
    setIsLoading(false);
  }

  return (
    <Card className="w-full max-w-md shadow-xl bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-primary">
          Reset Your Password
        </CardTitle>
        <CardDescription className="text-center text-muted-foreground">
          Enter your email address and we'll simulate sending a link to get back into your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {formMessage && (
              <Alert variant={formMessage.type === 'error' ? 'destructive' : 'default'} className={formMessage.type === 'success' ? 'border-green-500 text-green-700 dark:border-green-600 dark:text-green-400 [&>svg]:text-green-500 dark:[&>svg]:text-green-600' : ''}>
                {formMessage.type === 'success' ? <Mail className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                <AlertTitle>{formMessage.type === 'success' ? 'Check Your Email (Simulated)' : 'Error'}</AlertTitle>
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
                  {/* <FormMessage /> */} {/* Validation messages removed */}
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
