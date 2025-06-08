
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export default function NotificationSettingsPage() {
  const router = useRouter();

  return (
    <div className="container mx-auto max-w-2xl py-0 px-0 sm:py-8 sm:px-4 h-screen flex flex-col">
      <header className="flex items-center p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10 sm:hidden">
        <Button variant="ghost" size="icon" className="mr-2 h-9 w-9" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Back to Settings</span>
        </Button>
        <h1 className="text-xl font-semibold">Notifications</h1>
      </header>
      <Card className="shadow-none sm:shadow-lg rounded-none sm:rounded-lg border-0 sm:border flex-grow">
        <CardHeader className="hidden sm:block">
          <CardTitle className="text-2xl">Notifications</CardTitle>
          <CardDescription>Choose what updates you receive and how.</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <p className="text-muted-foreground mb-6">Notification preferences will be displayed here. This section is currently a placeholder.</p>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <Label htmlFor="push-notifications-main" className="font-medium">Push Notifications</Label>
                <p className="text-xs text-muted-foreground">Receive alerts directly on your device.</p>
              </div>
              <Switch id="push-notifications-main" defaultChecked />
            </div>
            <div className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <Label htmlFor="email-notifications" className="font-medium">Email Notifications</Label>
                <p className="text-xs text-muted-foreground">Get updates via email.</p>
              </div>
              <Switch id="email-notifications" />
            </div>
             <div className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <Label htmlFor="likes-notifications" className="font-medium">Likes on your posts</Label>
                <p className="text-xs text-muted-foreground">Notify when someone likes your post.</p>
              </div>
              <Switch id="likes-notifications" defaultChecked />
            </div>
             <div className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <Label htmlFor="comments-notifications" className="font-medium">Comments on your posts</Label>
                <p className="text-xs text-muted-foreground">Notify when someone comments.</p>
              </div>
              <Switch id="comments-notifications" defaultChecked />
            </div>
          </div>
           <Button variant="outline" className="mt-8 w-full sm:w-auto" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
