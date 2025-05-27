
'use client';

import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Cog, UserPlus, Edit3 } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation'; // Corrected import for useRouter
import type { User } from '@/lib/types';
import { useState, useEffect } from 'react';

// Mock current user data - in a real app, this would come from auth context
const mockUser: User = {
  id: 'user-current',
  name: 'Test User',
  username: 'testuser',
  avatarUrl: 'https://placehold.co/150x150.png',
  bio: "Just a regular user exploring XapZap. Passionate about coding, coffee, and cats. ᓚᘏᗢ Let's connect!",
  postsCount: 23,
  followersCount: 187,
  followingCount: 92,
  isCurrentUser: true,
};

export default function ProfilePage() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Simulate fetching user data
    setCurrentUser(mockUser);
  }, []);

  // Determine active tab based on pathname
  const getActiveTab = () => {
    if (pathname.endsWith('/posts')) return 'posts';
    if (pathname.endsWith('/followers')) return 'followers';
    if (pathname.endsWith('/following')) return 'following';
    return 'posts'; // Default to posts if on base profile page or unknown sub-route
  };
  const activeTab = getActiveTab();

  if (!currentUser) {
    return <div className="flex items-center justify-center h-screen"><p>Loading profile...</p></div>;
  }

  return (
    <div className="container mx-auto max-w-3xl px-0 md:px-4 py-4">
      {/* Profile Header */}
      <div className="p-4">
        <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 mb-6">
          <UserAvatar user={currentUser} size="lg" className="h-24 w-24 sm:h-32 sm:w-32 border-2 border-primary shadow-lg" />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start space-x-4 mb-2">
              <h1 className="text-2xl font-bold">{currentUser.name}</h1>
              <Link href="/profile/settings" legacyBehavior>
                <Button variant="ghost" size="icon" className="text-muted-foreground">
                  <Cog className="h-5 w-5" />
                  <span className="sr-only">Settings</span>
                </Button>
              </Link>
            </div>
            <p className="text-sm text-muted-foreground mb-1">@{currentUser.username}</p>
            {currentUser.bio && <p className="text-sm mb-3 leading-relaxed">{currentUser.bio}</p>}
            
            <div className="flex justify-center sm:justify-start space-x-4 text-sm mb-4">
              <div><span className="font-semibold">{currentUser.postsCount}</span> posts</div>
              <div><span className="font-semibold">{currentUser.followersCount}</span> followers</div>
              <div><span className="font-semibold">{currentUser.followingCount}</span> following</div>
            </div>

            {currentUser.isCurrentUser && (
              <div className="flex justify-center sm:justify-start space-x-2">
                <Button variant="outline" size="sm">
                  <Edit3 className="mr-2 h-4 w-4" /> Edit Profile
                </Button>
                 <Button variant="outline" size="sm">Share Profile</Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs for Posts, Followers, Following */}
      <Tabs defaultValue={activeTab} 
            onValueChange={(value) => router.push(`/profile/${value}`)} 
            className="w-full">
        <TabsList className="grid w-full grid-cols-3 rounded-none sm:rounded-md border-b sm:border-none">
          <TabsTrigger value="posts" className="py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none sm:rounded-sm">My Posts</TabsTrigger>
          <TabsTrigger value="followers" className="py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none sm:rounded-sm">Followers</TabsTrigger>
          <TabsTrigger value="following" className="py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none sm:rounded-sm">Following</TabsTrigger>
        </TabsList>
        {/* Content for these tabs will be rendered by their respective pages due to Next.js routing */}
        {/* This ProfilePage component effectively acts as a layout for /profile/* routes */}
      </Tabs>
      {/* The actual content for /profile/posts, /profile/followers, /profile/following will be children routes */}
    </div>
  );
}
// Export mockUser to be used in sub-pages if needed
export { mockUser as mockUserProfile };
