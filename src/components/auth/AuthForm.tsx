
'use client';

import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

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
import { Terminal } from "lucide-react";

const signInSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

const signUpSchema = z.object({
  name: z.string().min(1, { message: 'Name is required.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  countryCode: z.string().min(1, { message: 'Country code is required.' }),
  localPhoneNumber: z.string().min(1, { message: 'Phone number is required.' }),
});

type AuthFormProps = {
  mode: 'signin' | 'signup';
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isDetectingCountryCode, setIsDetectingCountryCode] = useState(false);
  const [detectedCountryCode, setDetectedCountryCode] = useState('');
  const [countryCodeDetectionError, setCountryCodeDetectionError] = useState<string | null>(null);

  const isSignUp = mode === 'signup';
  const schema = isSignUp ? signUpSchema : signInSchema;

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: isSignUp
      ? { name: '', email: '', password: '', countryCode: '', localPhoneNumber: '' }
      : { email: '', password: '' },
  });

  useEffect(() => {
    if (isSignUp) {
      setIsDetectingCountryCode(true);
      setCountryCodeDetectionError(null);
      fetch('https://ipapi.co/json/')
        .then(response => response.json())
        .then(data => {
          if (data && data.country_calling_code) {
            const code = data.country_calling_code.startsWith('+') ? data.country_calling_code : `+${data.country_calling_code}`;
            setDetectedCountryCode(code);
            form.setValue('countryCode', code, { shouldValidate: true });
          } else {
            setCountryCodeDetectionError('Could not automatically detect country code. Please enter it manually.');
          }
        })
        .catch(() => {
          setCountryCodeDetectionError('Failed to fetch country code. Please enter it manually.');
        })
        .finally(() => {
          setIsDetectingCountryCode(false);
        });
    }
  }, [isSignUp, form]);

  async function onSubmit(values: z.infer<typeof schema>) {
    setIsLoading(true);
    console.log('Form submitted for:', mode, values);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (mode === 'signup') {
      setIsLoading(false);
      // Simulate sending a welcome email
      console.log(`Simulating: Welcome email sent to ${values.email}`);
      alert('Sign up successful! Welcome to XapZap. A confirmation email (simulated) has been sent to your address. You are now signed in.');
      router.push('/'); // Redirect to the main app page (home feed)
    } else { // signin mode
      setIsLoading(false);
      alert('Sign in successful! Welcome back!');
      router.push('/chat'); // Redirect to the chat page
    }
  }

  return (
    <Card className="w-full max-w-md shadow-xl bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-primary">
          {isSignUp ? 'Create an Account' : 'Welcome Back!'}
        </CardTitle>
        <CardDescription className="text-center text-muted-foreground">
          {isSignUp ? 'Enter your details to get started.' : 'Sign in to continue to XapZap.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {isSignUp && (
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your Name" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="you@example.com" {...field} disabled={isLoading} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} disabled={isLoading} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isSignUp && (
              <>
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <div className="flex gap-2">
                    <FormField
                      control={form.control}
                      name="countryCode"
                      render={({ field }) => (
                        <FormItem className="w-20">
                          <FormControl>
                            <Input 
                              placeholder="+1" 
                              {...field} 
                              disabled={isLoading || (isDetectingCountryCode && !detectedCountryCode)} 
                              value={isDetectingCountryCode && !detectedCountryCode && !field.value ? "..." : field.value || detectedCountryCode}
                              readOnly={!!detectedCountryCode && !countryCodeDetectionError} // Make read-only if detected successfully
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="localPhoneNumber"
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input type="tel" placeholder="Your phone number" {...field} disabled={isLoading} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormMessage>
                    {form.formState.errors.countryCode?.message || form.formState.errors.localPhoneNumber?.message}
                  </FormMessage>
                </FormItem>

                {isDetectingCountryCode && (
                  <Alert variant="default" className="bg-secondary/50">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle className="text-xs">Heads up!</AlertTitle>
                    <AlertDescription className="text-xs">
                      Detecting country code...
                    </AlertDescription>
                  </Alert>
                )}
                {countryCodeDetectionError && (
                  <Alert variant="destructive">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle className="text-xs">Detection Failed</AlertTitle>
                    <AlertDescription className="text-xs">
                      {countryCodeDetectionError}
                    </AlertDescription>
                  </Alert>
                )}
              </>
            )}
            <Button type="submit" className="w-full" disabled={isLoading || (isSignUp && isDetectingCountryCode)}>
              {isLoading ? (isSignUp ? 'Creating Account...' : 'Signing In...') : (isSignUp ? 'Sign Up' : 'Sign In')}
            </Button>
          </form>
        </Form>
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <Button
              variant="link"
              className="p-0 h-auto font-semibold text-primary"
              onClick={() => !isLoading && router.push(isSignUp ? '/auth/sign-in' : '/auth/sign-up')}
              type="button"
              disabled={isLoading}
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </Button>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
