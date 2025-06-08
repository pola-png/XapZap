
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AccountSettingsPage() {
  const router = useRouter();

  return (
    <div className="container mx-auto max-w-2xl py-0 px-0 sm:py-8 sm:px-4 h-screen flex flex-col">
      <header className="flex items-center p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10 sm:hidden">
        <Button variant="ghost" size="icon" className="mr-2 h-9 w-9" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Back to Settings</span>
        </Button>
        <h1 className="text-xl font-semibold">Account Information</h1>
      </header>
      <Card className="shadow-none sm:shadow-lg rounded-none sm:rounded-lg border-0 sm:border flex-grow">
        <CardHeader className="hidden sm:block">
          <CardTitle className="text-2xl">Account Information</CardTitle>
          <CardDescription>Manage your name, email, phone, and other account details.</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <p className="text-muted-foreground mb-4">Account settings and options will be displayed here. This section is currently a placeholder.</p>
          <div className="space-y-3">
            <div className="p-3 border rounded-md">
              <h4 className="font-medium">Edit Profile</h4>
              <p className="text-xs text-muted-foreground">Update your name, username, bio.</p>
            </div>
            <div className="p-3 border rounded-md">
              <h4 className="font-medium">Change Password</h4>
              <p className="text-xs text-muted-foreground">Update your login password.</p>
            </div>
            <div className="p-3 border rounded-md">
              <h4 className="font-medium">Email Address</h4>
              <p className="text-xs text-muted-foreground">Manage your primary email.</p>
            </div>
          </div>
           <Button variant="outline" className="mt-6 w-full sm:w-auto" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
