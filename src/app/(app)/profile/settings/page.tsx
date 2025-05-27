
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ChevronRight, LogOut, Shield, Bell, UserCircle, Palette, HelpCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase'; // Import Firebase auth instance
import { signOut } from 'firebase/auth';

export default function SettingsPage() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // alert("Logged out successfully!"); // Optional: use toast for better UX
      router.push('/auth/sign-in'); 
    } catch (error) {
      console.error("Error signing out: ", error);
      alert("Failed to log out. Please try again.");
    }
  };

  const settingsItems = [
    { icon: UserCircle, title: 'Account Information', description: 'Manage your name, email, phone.', href: '/profile/settings/account' },
    { icon: Shield, title: 'Privacy & Security', description: 'Control who sees your activity.', href: '/profile/settings/privacy' },
    { icon: Bell, title: 'Notifications', description: 'Choose your alert preferences.', href: '/profile/settings/notifications' },
    { icon: Palette, title: 'Appearance', description: 'Customize theme and display.', href: '/profile/settings/appearance' },
    { icon: HelpCircle, title: 'Help & Support', description: 'FAQs, contact support.', href: '/profile/settings/help' },
  ];

  return (
    <div className="container mx-auto max-w-2xl py-0 px-0 sm:py-8 sm:px-4 h-screen flex flex-col">
        <header className="flex items-center p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10 sm:hidden">
            <Button variant="ghost" size="icon" className="mr-2 h-9 w-9" onClick={() => router.back()}>
                <ArrowLeft className="h-5 w-5" />
                <span className="sr-only">Back</span>
            </Button>
            <h1 className="text-xl font-semibold">Settings</h1>
        </header>
      <Card className="shadow-none sm:shadow-lg rounded-none sm:rounded-lg border-0 sm:border flex-grow flex flex-col">
        <CardHeader className="hidden sm:block">
          <CardTitle className="text-2xl">Settings</CardTitle>
          <CardDescription>Manage your account settings and preferences.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 flex-grow p-4 sm:p-6">
          {settingsItems.map((item, index) => (
            <Link href={item.href} key={item.title} legacyBehavior>
              <a className="flex items-center justify-between p-3 sm:p-4 rounded-lg hover:bg-accent transition-colors cursor-pointer border">
                <div className="flex items-center space-x-4">
                  <item.icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  <div>
                    <h3 className="font-medium text-sm sm:text-base">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </a>
            </Link>
          ))}

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-medium px-1 sm:px-0">App Settings</h3>
            <div className="flex items-center justify-between p-3 sm:p-4 rounded-lg border">
              <div className="space-y-0.5">
                <Label htmlFor="dark-mode" className="text-sm sm:text-base">Dark Mode</Label>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Enable or disable dark theme.
                </p>
              </div>
              <Switch id="dark-mode" aria-label="Toggle dark mode" />
            </div>
            <div className="flex items-center justify-between p-3 sm:p-4 rounded-lg border">
              <div className="space-y-0.5">
                <Label htmlFor="push-notifications" className="text-sm sm:text-base">Push Notifications</Label>
                 <p className="text-xs sm:text-sm text-muted-foreground">
                  Receive updates from the app.
                </p>
              </div>
              <Switch id="push-notifications" checked aria-label="Toggle push notifications"/>
            </div>
          </div>

        </CardContent>
        <CardFooter className="border-t p-4 sm:p-6 mt-auto">
          <Button variant="destructive" className="w-full sm:w-auto" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Log Out
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
