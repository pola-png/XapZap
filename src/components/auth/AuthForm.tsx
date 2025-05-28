
'use client';

// import * as z from 'zod'; // Zod removed
// import { zodResolver } from '@hookform/resolvers/zod'; // Zod removed
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Firebase auth imports removed
// import { auth } from '@/lib/firebase'; 
// import { 
//   createUserWithEmailAndPassword, 
//   signInWithEmailAndPassword,
// } from "firebase/auth";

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

// Zod schemas removed
// const signInSchema = z.object({
//   email: z.string().email({ message: 'Invalid email address.' }),
//   password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
// });

// const signUpSchemaInternal = z.object({
//   name: z.string().min(1, { message: 'Name is required.' }),
//   email: z.string().email({ message: 'Invalid email address.' }),
//   password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
//   countryCode: z.string().min(1, { message: 'Country code is required.' }),
//   localPhoneNumber: z.string().min(7, { message: 'Phone number must be at least 7 digits.' }),
// });

// const signUpSchemaForm = signUpSchemaInternal;

type AuthFormValues = {
  name?: string;
  email: string;
  password: string;
  countryCode?: string;
  localPhoneNumber?: string;
};

type AuthFormProps = {
  mode: 'signin' | 'signup';
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isDetectingCountryCode, setIsDetectingCountryCode] = useState(false);
  const [detectedCountryCode, setDetectedCountryCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const isSignUp = mode === 'signup';
  // const schema = isSignUp ? signUpSchemaForm : signInSchema; // Schema removed

  const form = useForm<AuthFormValues>({
    // resolver: zodResolver(schema), // Resolver removed
    defaultValues: isSignUp
      ? { name: '', email: '', password: '', countryCode: '', localPhoneNumber: '' }
      : { email: '', password: '' },
  });

  useEffect(() => {
    if (isSignUp) {
      setIsDetectingCountryCode(true);
      // Simulating country code detection without actual fetch
      setTimeout(() => {
        const mockCode = '+1'; // Mock detected code
        setDetectedCountryCode(mockCode);
        form.setValue('countryCode', mockCode, { shouldValidate: false }); // No validation
        setIsDetectingCountryCode(false);
        console.log("Simulated country code detection:", mockCode);
      }, 500);
    }
  }, [isSignUp, form]);

  const handleFirebaseError = (error: any) => {
    // This function remains for potential future use if Firebase is re-enabled,
    // but won't be called with current setup.
    console.error("Simulated Firebase Auth Error (auth disabled):", error);
    setFormError('An authentication error would appear here.');
  };

  async function onSubmit(values: AuthFormValues) {
    setIsLoading(true);
    setFormError(null);
    
    console.log("Form submitted with values (authentication disabled):", values);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate async operation

    if (mode === 'signup') {
      alert(`Sign-up attempt for ${values.name} with email ${values.email} (authentication disabled). Redirecting to home.`);
      router.push('/'); 
    } else { 
      alert(`Sign-in attempt for email ${values.email} (authentication disabled). Redirecting to home.`);
      router.push('/');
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
                <AlertTitle>Error</AlertTitle>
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
                    {/* <FormMessage /> */} {/* Validation messages removed */}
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
                  {/* <FormMessage /> */}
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
                  {/* <FormMessage /> */}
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
                   {/* <FormMessage>
                    { (form.formState.errors.countryCode?.message as string) || (form.formState.errors.localPhoneNumber?.message as string) }
                  </FormMessage> */}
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
