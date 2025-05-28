
'use client';

import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Cog, UserPlus, Edit3, Share2, Settings, UserCircle, LogIn } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { User } from '@/lib/types';
import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';

// Mock current user data - this will be overridden by Firebase auth if user is logged in
const mockUserProfileData: User = {
  id: 'user-current-mock',
  name: 'Alex Johnson', 
  username: 'alexj_codes', 
  avatarUrl: 'https://placehold.co/150x150.png',
  dataAiHint: 'man portrait tech',
  bio: "Frontend dev crafting beautiful UIs. Coffee enthusiast. Avid reader. Exploring the web, one component at a time. 🚀", 
  postsCount: 37, 
  followersCount: 256, 
  followingCount: 112, 
  isCurrentUser: true, // Assuming this page initially shows the current user's profile
};

export default function ProfilePage({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profileData, setProfileData] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        // In a real app, fetch profileData from your backend using user.uid
        // For now, we'll use mock data but mark it as the current user
        setProfileData({
          ...mockUserProfileData, // Use a copy of mock data
          id: user.uid,
          name: user.displayName || mockUserProfileData.name,
          username: user.email?.split('@')[0] || mockUserProfileData.username,
          avatarUrl: user.photoURL || mockUserProfileData.avatarUrl,
          isCurrentUser: true, // This is the logged-in user's profile
        });
      } else {
        setProfileData(null); // Clear profile data if no user
      }
      setIsLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  // Determine active tab based on pathname or query param for initial load
  const getActiveTab = () => {
    const tabFromQuery = searchParams.get('tab');
    if (tabFromQuery && ['posts', 'followers', 'following'].includes(tabFromQuery)) return tabFromQuery;
    if (pathname === '/profile' || pathname.startsWith('/profile/posts')) return 'posts';
    if (pathname.startsWith('/profile/followers')) return 'followers';
    if (pathname.startsWith('/profile/following')) return 'following';
    return 'posts';
  };
  
  const [activeTab, setActiveTab] = useState(getActiveTab());

  useEffect(() => {
    setActiveTab(getActiveTab());
  }, [pathname, searchParams]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    router.push(`/profile/${value}`, { scroll: false });
  };

  if (isLoadingAuth) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-128px)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2 mt-2 text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8 flex flex-col items-center justify-center min-h-[calc(100vh-128px)] text-center">
        <UserCircle className="h-20 w-20 text-muted-foreground/40 mb-6" />
        <h2 className="text-2xl font-semibold mb-2">View Your Profile</h2>
        <p className="text-muted-foreground mb-6 max-w-sm">
          Please sign in or create an account to access your profile, posts, followers, and more.
        </p>
        <div className="flex gap-4">
          <Button asChild size="lg" className="shadow-md">
            <Link href="/auth/sign-in">
              <LogIn className="mr-2 h-5 w-5" /> Sign In
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild className="shadow-sm">
            <Link href="/auth/sign-up">Create Account</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!profileData) { // Should not happen if firebaseUser exists, but as a fallback
     return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-128px)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2 mt-2 text-muted-foreground">Loading profile data...</p>
      </div>
    );
  }


  return (
    <div className="container mx-auto max-w-3xl px-0 md:px-4 py-0 md:py-4 flex flex-col min-h-[calc(100vh-64px)]">
      <div className="p-4">
        <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 mb-6">
          <UserAvatar user={profileData} size="xl" className="h-28 w-28 sm:h-36 sm:w-36 border-4 border-background shadow-lg ring-2 ring-primary" />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start space-x-3 mb-1 sm:mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold">{profileData.name}</h1>
              {profileData.isCurrentUser && (
                <Link href="/profile/settings" legacyBehavior>
                  <Button variant="ghost" size="icon" className="text-muted-foreground h-8 w-8 sm:h-9 sm:w-9">
                    <Settings className="h-5 w-5" />
                    <span className="sr-only">Settings</span>
                  </Button>
                </Link>
              )}
            </div>
            <p className="text-base text-muted-foreground mb-2 sm:mb-3">@{profileData.username}</p>
            {profileData.bio && <p className="text-sm mb-3 leading-relaxed max-w-md mx-auto sm:mx-0">{profileData.bio}</p>}
            
            <div className="flex justify-center sm:justify-start space-x-6 text-sm mb-4">
              <div><span className="font-bold text-base">{profileData.postsCount || 0}</span> posts</div>
              <Link href="/profile/followers" onClick={() => handleTabChange('followers')} className="hover:underline"><span className="font-bold text-base">{profileData.followersCount || 0}</span> followers</Link>
              <Link href="/profile/following" onClick={() => handleTabChange('following')} className="hover:underline"><span className="font-bold text-base">{profileData.followingCount || 0}</span> following</Link>
            </div>

            {profileData.isCurrentUser && (
              <div className="flex justify-center sm:justify-start space-x-2">
                <Button variant="outline" size="sm" className="shadow-sm">
                  <Edit3 className="mr-2 h-4 w-4" /> Edit Profile
                </Button>
                 <Button variant="outline" size="sm" className="shadow-sm">
                    <Share2 className="mr-2 h-4 w-4" /> Share Profile
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Tabs 
        value={activeTab} 
        onValueChange={handleTabChange}
        className="w-full flex flex-col flex-grow"
      >
        <TabsList className="grid w-full grid-cols-3 rounded-none sm:rounded-md border-y sm:border bg-background shadow-sm sticky top-0 z-10">
          <TabsTrigger value="posts" className="py-3 text-sm sm:text-base data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:font-semibold data-[state=active]:shadow-none rounded-none sm:rounded-l-sm data-[state=active]:border-b-2 sm:data-[state=active]:border-b-2">
            Posts
          </TabsTrigger>
          <TabsTrigger value="followers" className="py-3 text-sm sm:text-base data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:font-semibold data-[state=active]:shadow-none rounded-none data-[state=active]:border-b-2 sm:data-[state=active]:border-b-2">
            Followers
          </TabsTrigger>
          <TabsTrigger value="following" className="py-3 text-sm sm:text-base data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:font-semibold data-[state=active]:shadow-none rounded-none sm:rounded-r-sm data-[state=active]:border-b-2 sm:data-[state=active]:border-b-2">
            Following
          </TabsTrigger>
        </TabsList>
        
        <div className="flex-grow">
            {children}
        </div>
      </Tabs>
    </div>
  );
}

// Export a version of mockUserProfileData for sub-pages to potentially use if needed
// although ideally sub-pages would also fetch their own data or receive it via props.
export { mockUserProfileData as mockUserProfile };
