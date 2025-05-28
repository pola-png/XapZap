
'use client';

import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase'; // Import db
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore"; // Import Firestore functions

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
import { AlertTriangle, Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";

const signInSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }), // Min 1 for any password
});

const signUpSchema = z.object({
  name: z.string().min(1, { message: 'Name is required.' }).max(50, { message: 'Name cannot exceed 50 characters.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  countryCode: z.string().min(1, { message: 'Country code is required.' }).regex(/^\+\d{1,3}$/, { message: 'Invalid country code format (e.g., +1, +44)'}),
  localPhoneNumber: z.string().min(7, { message: 'Phone number must be at least 7 digits.' }).max(15, {message: 'Phone number too long.'}).regex(/^\d+$/, {message: "Phone number must contain only digits."}),
});

type AuthFormValues = z.infer<typeof signInSchema> | z.infer<typeof signUpSchema>;

type AuthFormProps = {
  mode: 'signin' | 'signup';
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isDetectingCountryCode, setIsDetectingCountryCode] = useState(false);
  const [detectedCountryCode, setDetectedCountryCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const isSignUp = mode === 'signup';
  const schema = isSignUp ? signUpSchema : signInSchema;

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues: isSignUp
      ? { name: '', email: '', password: '', countryCode: '', localPhoneNumber: '' }
      : { email: '', password: '' },
  });

  useEffect(() => {
    if (isSignUp) {
      setIsDetectingCountryCode(true);
      fetch('https://ipapi.co/json/')
        .then(response => response.json())
        .then(data => {
          const code = data.country_calling_code || '+1'; // Default to +1 if not found
          setDetectedCountryCode(code);
          form.setValue('countryCode', code, { shouldValidate: true });
          setIsDetectingCountryCode(false);
        })
        .catch(error => {
          console.warn("Country code detection failed:", error);
          setDetectedCountryCode('+1'); // Fallback
          form.setValue('countryCode', '+1', { shouldValidate: false }); // Don't validate fallback immediately
          setIsDetectingCountryCode(false);
        });
    }
  }, [isSignUp, form]);

  const handleFirebaseError = (error: any) => {
    console.error("Firebase Auth Error:", error.code, error.message);
    switch (error.code) {
      case 'auth/email-already-in-use':
        setFormError('This email address is already in use. Please use a different email or sign in.');
        break;
      case 'auth/invalid-email':
        setFormError('The email address is not valid. Please check and try again.');
        break;
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        setFormError('Invalid email or password. Please try again.');
        break;
      case 'auth/weak-password':
        setFormError('The password is too weak. Please choose a stronger password (at least 6 characters).');
        break;
      case 'auth/too-many-requests':
        setFormError('Access to this account has been temporarily disabled due to many failed login attempts. You can immediately restore it by resetting your password or you can try again later.');
        break;
      default:
        setFormError('An unexpected error occurred. Please try again.');
    }
  };

  async function onSubmit(values: AuthFormValues) {
    setIsLoading(true);
    setFormError(null);
    setFormSuccess(null);

    const typedValues = values as any; // To access properties dynamically based on mode

    if (isSignUp) {
      try {
        const { name, email, password, countryCode, localPhoneNumber } = values as z.infer<typeof signUpSchema>;
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update Firebase Auth profile
        await updateProfile(user, { displayName: name });
        
        // Create user document in Firestore
        const fullPhoneNumber = `${countryCode}${localPhoneNumber}`;
        const userDocRef = doc(db, "users", user.uid);

        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          name: name,
          username: email.split('@')[0] + Math.floor(Math.random() * 1000), // Basic unique username
          phoneNumber: fullPhoneNumber,
          avatarUrl: "", // Initialize or use a default placeholder
          bio: "",
          postsCount: 0,
          followersCount: 0,
          followingCount: 0,
          createdAt: serverTimestamp(),
        });

        setFormSuccess(`Account created for ${name}! A confirmation email would typically be sent. Redirecting to home...`);
        // Simulate sending welcome email
        console.log(`Simulated: Welcome email sent to ${email}`);
        
        const redirectPath = searchParams.get('redirect') || '/';
        router.push(redirectPath);

      } catch (error: any) {
        handleFirebaseError(error);
      }
    } else { // Sign In
      try {
        const { email, password } = values as z.infer<typeof signInSchema>;
        await signInWithEmailAndPassword(auth, email, password);
        setFormSuccess('Sign in successful! Redirecting...');
        
        const redirectPath = searchParams.get('redirect') || '/';
        router.push(redirectPath);

      } catch (error: any) {
        handleFirebaseError(error);
      }
    }
    setIsLoading(false);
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
            {formSuccess && (
              <Alert variant="default" className="border-green-500 text-green-700 dark:border-green-600 dark:text-green-400 [&>svg]:text-green-500 dark:[&>svg]:text-green-600">
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Success</AlertTitle>
                <AlertDescription>{formSuccess}</AlertDescription>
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
                        <FormItem className="w-20"> {/* Adjusted width */}
                          <FormControl>
                            <Input 
                              placeholder="+1" 
                              {...field} 
                              disabled={isLoading || isDetectingCountryCode} 
                              value={(isDetectingCountryCode && !field.value && !detectedCountryCode) ? "..." : field.value || detectedCountryCode}
                              className="h-11"
                            />
                          </FormControl>
                           <FormMessage />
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
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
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

            <Button 
              type="submit" 
              className="w-full h-11" 
              disabled={isLoading || (isSignUp && isDetectingCountryCode && !form.getValues('countryCode'))}
            >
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
