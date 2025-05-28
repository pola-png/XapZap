
'use client';

import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { auth } from '@/lib/firebase'; 
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  // sendPasswordResetEmail, // Will be used in forgot-password page
} from "firebase/auth";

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
import { AlertTriangle, Eye, EyeOff, Loader2 } from "lucide-react";

const signInSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

const signUpSchemaInternal = z.object({
  name: z.string().min(1, { message: 'Name is required.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  countryCode: z.string().min(1, { message: 'Country code is required.' }),
  localPhoneNumber: z.string().min(7, { message: 'Phone number must be at least 7 digits.' }),
});

const signUpSchemaForm = signUpSchemaInternal;

type AuthFormProps = {
  mode: 'signin' | 'signup';
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isDetectingCountryCode, setIsDetectingCountryCode] = useState(false);
  const [detectedCountryCode, setDetectedCountryCode] = useState('');
  // const [countryCodeDetectionError, setCountryCodeDetectionError] = useState<string | null>(null); // Keep this commented for now
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const isSignUp = mode === 'signup';
  const schema = isSignUp ? signUpSchemaForm : signInSchema;

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: isSignUp
      ? { name: '', email: '', password: '', countryCode: '', localPhoneNumber: '' }
      : { email: '', password: '' },
  });

  useEffect(() => {
    if (isSignUp) {
      setIsDetectingCountryCode(true);
      fetch('https://ipapi.co/json/')
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
          if (data && data.country_calling_code) {
            const code = data.country_calling_code.startsWith('+') ? data.country_calling_code : `+${data.country_calling_code}`;
            setDetectedCountryCode(code);
            form.setValue('countryCode', code, { shouldValidate: true });
          } else {
            console.warn('Could not automatically detect country code via ipapi.co.');
          }
        })
        .catch((error) => {
          console.error("Failed to fetch country code:", error);
          console.warn('Failed to fetch country code via ipapi.co.');
        })
        .finally(() => {
          setIsDetectingCountryCode(false);
        });
    }
  }, [isSignUp, form]);

  const handleFirebaseError = (error: any) => {
    console.error("Firebase Auth Error:", error);
    switch (error.code) {
      case 'auth/invalid-email':
        setFormError('Invalid email address format.');
        break;
      case 'auth/user-disabled':
        setFormError('This user account has been disabled.');
        break;
      case 'auth/user-not-found':
        setFormError('No user found with this email. Please sign up or check your email.');
        break;
      case 'auth/wrong-password':
        setFormError('Incorrect password. Please try again.');
        break;
      case 'auth/email-already-in-use':
        setFormError('This email address is already in use. Please sign in.');
        break;
      case 'auth/weak-password':
        setFormError('Password is too weak. It should be at least 6 characters.');
        break;
      case 'auth/invalid-credential':
         setFormError('Invalid credentials. Please check your email and password.');
         break;
      case 'auth/configuration-not-found':
        setFormError('Firebase Authentication is not configured correctly. Please check your Firebase project settings.');
        break;
      case 'auth/api-key-not-valid':
        setFormError('Invalid Firebase API Key. Please check your .env configuration.');
        break;
      default:
        setFormError('An unexpected error occurred. Please try again.');
    }
  };

  async function onSubmit(values: z.infer<typeof schema>) {
    setIsLoading(true);
    setFormError(null);
    
    const email = values.email;
    const password = values.password;

    try {
      if (mode === 'signup') {
        const typedValues = values as z.infer<typeof signUpSchemaInternal>;
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        console.log('Sign up successful:', userCredential.user);
        alert(`Sign up successful! Welcome to XapZap, ${typedValues.name}!\nA (simulated) confirmation email has been sent to ${email}. You are now signed in.`);
        router.push('/'); 
      } else { 
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log('Sign in successful:', userCredential.user);
        router.push('/');
      }
    } catch (error: any) {
      handleFirebaseError(error);
    } finally {
      setIsLoading(false);
    }
  }

  const handleForgotPassword = () => {
    if (!isLoading) {
      router.push('/auth/forgot-password');
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  return (
    <Card className="w-full max-w-md shadow-xl bg-card/90 backdrop-blur-sm">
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
            {formError && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Authentication Error</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}
            {isSignUp && (
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your Name" {...field} disabled={isLoading} className="h-11"/>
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
                    <Input type="email" placeholder="you@example.com" {...field} disabled={isLoading} className="h-11"/>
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
                    <div className="relative">
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        {...field}
                        disabled={isLoading}
                        className="pr-10 h-11" 
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:text-foreground"
                        onClick={togglePasswordVisibility}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        tabIndex={-1} 
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </Button>
                    </div>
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
                              disabled={isLoading || isDetectingCountryCode} 
                              value={(isDetectingCountryCode && !field.value && !detectedCountryCode) ? "..." : field.value || detectedCountryCode}
                              className="h-11"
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
                            <Input type="tel" placeholder="Your phone number" {...field} disabled={isLoading} className="h-11"/>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                   <FormMessage>
                    { (form.formState.errors.countryCode?.message as string) || (form.formState.errors.localPhoneNumber?.message as string) }
                  </FormMessage>
                </FormItem>
              </>
            )}
            
            {!isSignUp && (
              <div className="text-right">
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="p-0 h-auto text-xs text-primary"
                  onClick={handleForgotPassword}
                  disabled={isLoading}
                >
                  Forgot password?
                </Button>
              </div>
            )}

            <Button type="submit" className="w-full h-11" disabled={isLoading || (isSignUp && isDetectingCountryCode && !form.getValues('countryCode'))}>
              {isLoading ? (
                <>
                 <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                 <span>{isSignUp ? 'Creating Account...' : 'Signing In...'}</span>
                </>
              ) : (isSignUp ? 'Sign Up' : 'Sign In')}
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
