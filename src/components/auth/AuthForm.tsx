
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Eye, EyeOff, LogIn, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

const signInSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

const signUpSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  confirmPassword: z.string().min(6, { message: "Password must be at least 6 characters." }),
  countryCode: z.string().min(1, { message: "Country code detection failed or is missing." }).max(4, {message: "Country code is too long."}),
  localPhoneNumber: z.string().min(7, { message: "Phone number must be at least 7 digits." }).max(15, {message: "Phone number is too long."}),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match.",
  path: ["confirmPassword"],
});

type AuthFormProps = {
  mode: "signin" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const isSignUp = mode === "signup";
  const schema = isSignUp ? signUpSchema : signInSchema;
  type FormData = z.infer<typeof schema>;

  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
      ...(isSignUp && { confirmPassword: "", countryCode: "", localPhoneNumber: "" }),
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // State for country code detection
  const [detectedCountryCode, setDetectedCountryCode] = useState<string>("");
  const [isDetectingCountryCode, setIsDetectingCountryCode] = useState(isSignUp);
  const [countryCodeError, setCountryCodeError] = useState<string | null>(null);

  useEffect(() => {
    if (isSignUp) {
      setIsDetectingCountryCode(true);
      setCountryCodeError(null);
      fetch('https://ipapi.co/json/')
        .then(response => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          return response.json();
        })
        .then(data => {
          if (data && data.country_calling_code) {
            const code = data.country_calling_code;
            setDetectedCountryCode(code);
            form.setValue("countryCode", code, { shouldValidate: true });
          } else {
            throw new Error("Country code not found in response");
          }
        })
        .catch(error => {
          console.error("Failed to detect country code:", error);
          setCountryCodeError("Could not auto-detect country code. Please ensure it's entered if not detected.");
          setDetectedCountryCode(""); 
          form.setValue("countryCode", "", { shouldValidate: true });
        })
        .finally(() => {
          setIsDetectingCountryCode(false);
        });
    }
  }, [isSignUp, form]);


  async function onSubmit(values: FormData) {
    setIsSubmitting(true);
    console.log("Form values:", values);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    
    if (isSignUp) {
      toast({
        title: "Registration Successful!",
        description: "Welcome! Your account has been (simulated) created and you're now signed in. A welcome email would normally be sent to your address.",
        variant: "default",
      });
      console.log(`Simulating: Welcome and confirmation email would be sent to ${values.email}`);
      router.push('/'); // Auto sign-in by redirecting to home/feed page
    } else {
      toast({
        title: "Sign In Successful!",
        description: "You have been (simulated) signed in.",
        variant: "default",
      });
      router.push('/'); // Redirect to home/feed page
    }
  }

  const countryCodeToDisplay = isDetectingCountryCode ? "..." : (form.getValues("countryCode") || (countryCodeError ? "N/A" : ""));


  return (
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold text-primary">
          {isSignUp ? "Create Account" : "Welcome Back!"}
        </CardTitle>
        <CardDescription>
          {isSignUp ? "Join XapZap today." : "Sign in to continue to XapZap."}
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="you@example.com" {...field} />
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
                      <Input type={showPassword ? "text" : "password"} placeholder="••••••••" {...field} />
                       <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isSignUp && (
              <>
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input type={showConfirmPassword ? "text" : "password"} placeholder="••••••••" {...field} />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                    control={form.control}
                    name="countryCode"
                    render={({ field }) => (
                        <FormItem className="hidden">
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        </FormItem>
                    )}
                />

                <FormField
                  control={form.control}
                  name="localPhoneNumber" 
                  render={({ field: localPhoneField }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <div className="flex items-stretch space-x-2">
                        <div className="relative w-20"> {/* Adjusted width for country code */}
                          <Input
                            value={countryCodeToDisplay}
                            readOnly
                            className="h-full text-center bg-muted/50 pr-2 focus-visible:ring-0 focus-visible:ring-offset-0"
                            aria-label="Country Code"
                          />
                          {isDetectingCountryCode && (
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                          )}
                        </div>
                        <FormControl className="flex-1">
                          <Input type="tel" placeholder="Your number" {...localPhoneField} />
                        </FormControl>
                      </div>
                      <FormMessage /> 
                      {!form.formState.errors.localPhoneNumber && form.formState.errors.countryCode && (
                        <p className="text-sm font-medium text-destructive">{form.formState.errors.countryCode.message}</p>
                      )}
                      {!form.formState.errors.localPhoneNumber && !form.formState.errors.countryCode && countryCodeError && (
                         <p className="text-sm font-medium text-destructive">{countryCodeError}</p>
                      )}
                    </FormItem>
                  )}
                />
              </>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button type="submit" className="w-full" disabled={isSubmitting || (isSignUp && isDetectingCountryCode)}>
               {isSubmitting ? (
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                isSignUp ? <UserPlus className="mr-2 h-5 w-5"/> : <LogIn className="mr-2 h-5 w-5"/>
              )}
              {isSubmitting ? (isSignUp ? "Creating Account..." : "Signing In...") : (isSignUp ? "Sign Up" : "Sign In")}
            </Button>
            <p className="text-sm text-muted-foreground">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <Link href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"} className="font-medium text-primary hover:underline">
                {isSignUp ? "Sign In" : "Sign Up"}
              </Link>
            </p>
            {!isSignUp && (
                 <Link href="/" className="text-sm text-muted-foreground hover:text-primary hover:underline">
                    View feed as guest
                </Link>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

