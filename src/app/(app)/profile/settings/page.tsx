
"use client";

import { ArrowLeft, Bell, Shield, UserCircle, Palette, HelpCircle, LogOut, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";


export default function SettingsPage() {
  const { toast } = useToast();
  const router = useRouter();

  const handleLogout = () => {
    console.log("Logging out from settings...");
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
    router.push('/auth/sign-in');
  };

  const settingItems = [
    {
      icon: UserCircle,
      title: "Account Information",
      description: "Manage your name, username, email",
      action: <ChevronRight className="text-muted-foreground" />,
      onClick: () => toast({ title: "Navigate", description: "To Account Info page (not implemented)"}),
    },
    {
      icon: Shield,
      title: "Privacy & Security",
      description: "Control who sees your posts, password",
      action: <ChevronRight className="text-muted-foreground" />,
      onClick: () => toast({ title: "Navigate", description: "To Privacy page (not implemented)"}),
    },
    {
      icon: Bell,
      title: "Notifications",
      description: "Push notifications, email, SMS",
      action: <ChevronRight className="text-muted-foreground" />,
      onClick: () => toast({ title: "Navigate", description: "To Notifications page (not implemented)"}),
    },
    {
      icon: Palette,
      title: "Appearance",
      description: "Theme (Light/Dark), font size",
      action: (
        <div className="flex items-center space-x-2">
          <Label htmlFor="dark-mode-switch" className="text-sm text-muted-foreground">Dark Mode</Label>
          <Switch id="dark-mode-switch" 
            onCheckedChange={(checked) => {
              toast({ title: "Theme Change", description: `Dark mode ${checked ? 'enabled' : 'disabled'} (UI not implemented)`});
              // Add actual theme switching logic here if desired using document.documentElement.classList
            }}
          />
        </div>
      ),
    },
     {
      icon: HelpCircle,
      title: "Help & Support",
      description: "FAQs, contact support",
      action: <ChevronRight className="text-muted-foreground" />,
      onClick: () => toast({ title: "Navigate", description: "To Help page (not implemented)"}),
    },
  ];

  return (
    <div className="container mx-auto max-w-2xl px-0 md:px-4 py-4 pb-20 md:pb-4"> {/* Added padding-bottom for mobile */}
      <div className="flex items-center mb-6 px-4 md:px-0">
        <Button variant="ghost" size="icon" className="mr-2" asChild>
          <Link href="/profile">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>
      
      <Card className="shadow-none border-0 md:border md:shadow-lg">
        <CardContent className="p-0 md:p-4">
          <div className="space-y-1">
            {settingItems.map((item, index) => (
              <React.Fragment key={item.title}>
                <button
                  onClick={item.onClick}
                  disabled={!item.onClick}
                  className="flex items-center justify-between w-full p-3 md:p-4 rounded-lg hover:bg-muted transition-colors text-left disabled:cursor-not-allowed"
                >
                  <div className="flex items-center space-x-3">
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                  {item.action}
                </button>
                {index < settingItems.length -1 && <Separator className="mx-2 md:mx-4" />}
              </React.Fragment>
            ))}
          </div>
          
          <Separator className="my-4" />

          <div className="px-3 md:px-4">
            <Button
                variant="destructive"
                className="w-full justify-start p-3 md:p-4 text-destructive hover:bg-destructive/90 hover:text-destructive-foreground"
                onClick={handleLogout}
              >
                <LogOut className="mr-3 h-5 w-5" />
                Logout
              </Button>
          </div>
           <div className="text-center text-xs text-muted-foreground mt-6 px-3 md:px-4">
            XapZap Version 0.1.0 (Simulated)
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

    