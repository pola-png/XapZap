
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, LifeBuoy, BookOpen, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HelpSettingsPage() {
  const router = useRouter();

  return (
    <div className="container mx-auto max-w-2xl py-0 px-0 sm:py-8 sm:px-4 h-screen flex flex-col">
      <header className="flex items-center p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10 sm:hidden">
        <Button variant="ghost" size="icon" className="mr-2 h-9 w-9" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Back to Settings</span>
        </Button>
        <h1 className="text-xl font-semibold">Help & Support</h1>
      </header>
      <Card className="shadow-none sm:shadow-lg rounded-none sm:rounded-lg border-0 sm:border flex-grow">
        <CardHeader className="hidden sm:block">
          <CardTitle className="text-2xl">Help & Support</CardTitle>
          <CardDescription>Find answers to your questions and get support.</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <p className="text-muted-foreground mb-6">Help and support options will be displayed here. This section is currently a placeholder.</p>
          
          <div className="space-y-4">
            <Link href="#" legacyBehavior>
              <a className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-accent transition-colors">
                <BookOpen className="h-6 w-6 text-primary" />
                <div>
                  <h4 className="font-medium">Knowledge Base / FAQs</h4>
                  <p className="text-xs text-muted-foreground">Find answers to common questions.</p>
                </div>
              </a>
            </Link>
            <Link href="#" legacyBehavior>
              <a className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-accent transition-colors">
                <Send className="h-6 w-6 text-primary" />
                <div>
                  <h4 className="font-medium">Contact Support</h4>
                  <p className="text-xs text-muted-foreground">Get in touch with our support team.</p>
                </div>
              </a>
            </Link>
             <Link href="#" legacyBehavior>
              <a className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-accent transition-colors">
                <LifeBuoy className="h-6 w-6 text-primary" />
                <div>
                  <h4 className="font-medium">Report a Problem</h4>
                  <p className="text-xs text-muted-foreground">Let us know if something isn't working.</p>
                </div>
              </a>
            </Link>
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
