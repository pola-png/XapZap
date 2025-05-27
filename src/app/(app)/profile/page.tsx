
"use client";

import UserAvatar from "@/components/app/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { User } from "@/lib/types";
import { Edit3, Settings, LogOut, Users, FileText, UserPlus } from "lucide-react";
import Link from "next/link";

// Export mockUser so it can be used elsewhere (e.g., for new posts)
export const mockUser: User = {
  id: "currentUser",
  username: "myusername",
  name: "My Full Name",
  avatarUrl: "https://placehold.co/200x200.png?p=1",
  bio: "This is my XapZap bio! Sharing my life and thoughts. Follow for more cool content. #XapZapLife",
};

// Mock stats
const mockStats = {
  posts: 125,
  followers: 1256,
  following: 340,
};

export default function ProfilePage() {
  const handleLogout = () => {
    // Implement actual logout logic here
    console.log("Logging out...");
    // Redirect to sign-in page, e.g., router.push('/auth/sign-in');
  };

  return (
    <div className="container mx-auto max-w-2xl px-0 md:px-4 py-4">
      <Card className="overflow-hidden shadow-xl rounded-b-xl">
        <div className="h-32 bg-gradient-to-r from-primary to-accent" data-ai-hint="abstract banner">
          {/* Cover Image Placeholder */}
        </div>
        <CardHeader className="relative -mt-16 flex flex-col items-center text-center px-4 pt-0 pb-4">
          <UserAvatar user={mockUser} size="lg" className="h-24 w-24 border-4 border-background shadow-md mb-2" />
          <h1 className="text-2xl font-bold">{mockUser.name}</h1>
          <p className="text-sm text-muted-foreground">@{mockUser.username}</p>
          {mockUser.bio && <p className="mt-2 text-sm text-center max-w-md">{mockUser.bio}</p>}
          <Button variant="outline" size="sm" className="mt-3">
            <Edit3 className="mr-2 h-4 w-4" /> Edit Profile
          </Button>
        </CardHeader>
        <CardContent className="px-0">
          <div className="flex justify-around border-t border-b py-3">
            <div className="text-center">
              <p className="text-lg font-semibold">{mockStats.posts.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Posts</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold">{mockStats.followers.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Followers</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold">{mockStats.following.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Following</p>
            </div>
          </div>
          
          {/* Future feature links */}
          <div className="px-4 py-3 space-y-1">
            <Link href="/profile/posts" className="flex items-center p-2 rounded-md hover:bg-muted transition-colors">
              <FileText className="mr-3 h-5 w-5 text-primary" />
              <span>My Posts</span>
            </Link>
            <Link href="/profile/followers" className="flex items-center p-2 rounded-md hover:bg-muted transition-colors">
              <Users className="mr-3 h-5 w-5 text-primary" />
              <span>Followers</span>
            </Link>
             <Link href="/profile/following" className="flex items-center p-2 rounded-md hover:bg-muted transition-colors">
              <UserPlus className="mr-3 h-5 w-5 text-primary" />
              <span>Following</span>
            </Link>
            <Separator className="my-2" />
            <Link href="/profile/settings" className="flex items-center p-2 rounded-md hover:bg-muted transition-colors">
              <Settings className="mr-3 h-5 w-5 text-muted-foreground" />
              <span>Settings</span>
            </Link>
            <Button
              variant="ghost"
              className="w-full justify-start p-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={handleLogout}
            >
              <LogOut className="mr-3 h-5 w-5" />
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>
       {/* Placeholder for user's posts grid/list */}
       <div className="mt-6 p-4 text-center text-muted-foreground">
        <p>User's posts will be displayed here.</p>
      </div>
    </div>
  );
}
