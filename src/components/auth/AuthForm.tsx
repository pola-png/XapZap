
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
import { AlertTriangle, Terminal, Eye, EyeOff } from "lucide-react"; // Added Eye and EyeOff

// Mock user data - in a real app, this would come from a database
const mockUsers: Array<z.infer<typeof signUpSchemaInternal>> = [
  {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    countryCode: '+1',
    localPhoneNumber: '5551234567'
  }
];

const signInSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

// Internal schema for mockUsers and form, includes password
const signUpSchemaInternal = z.object({
  name: z.string().min(1, { message: 'Name is required.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  countryCode: z.string().min(1, { message: 'Country code is required.' }),
  localPhoneNumber: z.string().min(1, { message: 'Phone number is required.' }),
});

// Schema for form validation (excluding direct password storage in 'values' after submission if sensitive)
const signUpSchemaForm = signUpSchemaInternal;


type AuthFormProps = {
  mode: 'signin' | 'signup';
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isDetectingCountryCode, setIsDetectingCountryCode] = useState(false);
  const [detectedCountryCode, setDetectedCountryCode] = useState('');
  const [countryCodeDetectionError, setCountryCodeDetectionError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false); // State for password visibility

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
      setCountryCodeDetectionError(null);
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
            setCountryCodeDetectionError('Could not automatically detect country code. Please enter it manually.');
          }
        })
        .catch((error) => {
          console.error("Failed to fetch country code:", error);
          setCountryCodeDetectionError('Failed to fetch country code. Please enter it manually.');
        })
        .finally(() => {
          setIsDetectingCountryCode(false);
        });
    }
  }, [isSignUp, form]);

  async function onSubmit(values: z.infer<typeof schema>) {
    setIsLoading(true);
    setFormError(null);
    console.log('Form submitted for:', mode, values);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (mode === 'signup') {
      const typedValues = values as z.infer<typeof signUpSchemaInternal>;
      const existingUser = mockUsers.find(user => user.email === typedValues.email);
      if (existingUser) {
        setFormError('An account with this email already exists. Please sign in or use a different email.');
        setIsLoading(false);
        return;
      }
      // Simulate adding user to mock database
      mockUsers.push(typedValues);
      console.log('Simulating: New user added to mockUsers', typedValues.email);
      alert(`Sign up successful! Welcome to XapZap, ${typedValues.name}!\nA confirmation email (simulated) has been sent to ${typedValues.email}. You are now signed in.`);
      router.push('/'); // Redirect to the home page
    } else { // signin mode
      const typedValues = values as z.infer<typeof signInSchema>;
      const existingUser = mockUsers.find(user => user.email === typedValues.email);
      if (!existingUser) {
        setFormError('User not found. Please check your email or sign up.');
        setIsLoading(false);
        return;
      }
      if (existingUser.password !== typedValues.password) {
        setFormError('Incorrect password. Please try again.');
        setIsLoading(false);
        return;
      }
      alert(`Sign in successful! Welcome back, ${existingUser.name}!`);
      router.push('/'); // Redirect to the home page
    }
    setIsLoading(false);
  }

  const handleForgotPassword = () => {
    const email = form.getValues("email");
    if (email) {
      alert(`If an account exists for ${email}, a password reset link (simulated) has been sent.`);
    } else {
      alert("Please enter your email address first to reset your password.");
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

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
                    <div className="relative">
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        {...field}
                        disabled={isLoading}
                        className="pr-10" // Add padding to make space for the icon
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute inset-y-0 right-0 h-full px-3 text-muted-foreground hover:text-foreground"
                        onClick={togglePasswordVisibility}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        tabIndex={-1} // Keep it out of tab order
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
                              disabled={isLoading || (isDetectingCountryCode && !detectedCountryCode)} 
                              value={isDetectingCountryCode && !detectedCountryCode && !field.value ? "..." : field.value || detectedCountryCode}
                              readOnly={!!detectedCountryCode && !countryCodeDetectionError} // Make it read-only if code detected successfully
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
                  {/* Consolidate phone number error messages */}
                  <FormMessage>
                    { (form.formState.errors as any).countryCode?.message || (form.formState.errors as any).localPhoneNumber?.message || (form.formState.errors as any).phoneNumber?.message}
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
