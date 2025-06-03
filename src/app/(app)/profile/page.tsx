
'use client';

import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Cog, UserPlus, Edit3, Share2, Settings, UserCircle, LogIn } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { User } from '@/lib/types';
import { useState, useEffect, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';


export default function ProfilePage({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profileData, setProfileData] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsLoadingAuth(true); // Start auth loading
      setFirebaseUser(user);
      if (user) {
        setIsLoadingProfile(true);
        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            const fetchedData = userDocSnap.data() as User; // Assume User type matches Firestore structure
            setProfileData({
              ...fetchedData,
              id: user.uid, // Ensure id is from auth
              isCurrentUser: true, // This is the logged-in user's profile
              // Use Firebase Auth data as fallback if specific fields are missing in Firestore
              name: fetchedData.name || user.displayName,
              username: fetchedData.username || user.email?.split('@')[0] || 'user',
              avatarUrl: fetchedData.avatarUrl || user.photoURL || 'https://placehold.co/150x150.png',
            });
          } else {
            // This case might happen if the user document wasn't created properly during sign-up
            // Or if we are viewing a profile that doesn't exist (not applicable here yet)
            console.warn("User document not found in Firestore for UID:", user.uid);
            // Fallback to creating a minimal profile from auth data if Firestore doc is missing
            setProfileData({
              id: user.uid,
              name: user.displayName || user.email?.split('@')[0] || 'New User',
              username: user.email?.split('@')[0] || `user_${user.uid.substring(0,5)}`,
              avatarUrl: user.photoURL || 'https://placehold.co/150x150.png',
              dataAiHint: 'profile default',
              bio: "Welcome to XapZap! Update your profile.",
              postsCount: 0,
              followersCount: 0,
              followingCount: 0,
              isCurrentUser: true,
            });
            toast({
              title: "Profile Incomplete",
              description: "Your profile data is being set up. Some information might be default.",
              variant: "default"
            })
          }
        } catch (error) {
          console.error("Error fetching user profile from Firestore:", error);
          toast({
            title: "Error Loading Profile",
            description: "Could not fetch your profile data. Please try again later.",
            variant: "destructive",
          });
          // Fallback to auth data if Firestore fetch fails
           setProfileData({
              id: user.uid,
              name: user.displayName || user.email?.split('@')[0] || 'User',
              username: user.email?.split('@')[0] || `user_${user.uid.substring(0,5)}`,
              avatarUrl: user.photoURL || 'https://placehold.co/150x150.png',
              dataAiHint: 'profile error',
              bio: "Error loading bio.",
              postsCount: 0,
              followersCount: 0,
              followingCount: 0,
              isCurrentUser: true,
            });
        } finally {
          setIsLoadingProfile(false);
        }
      } else {
        setProfileData(null); // Clear profile data if no user
        setIsLoadingProfile(false); // Not loading profile if no user
      }
      setIsLoadingAuth(false); // Finish auth loading
    });
    return () => unsubscribe();
  }, [toast]);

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

  if (isLoadingAuth || (firebaseUser && isLoadingProfile)) {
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
            <Link href="/auth/sign-in?redirect=/profile">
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

  if (!profileData) { // Should ideally not happen if firebaseUser exists and not isLoadingProfile
     return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-128px)]">
        <UserCircle className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <p className="text-muted-foreground">Could not load profile data.</p>
         <Button variant="link" asChild className="mt-4">
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    );
  }


  return (
    <div className="container mx-auto max-w-3xl px-0 md:px-4 py-0 md:py-4 flex flex-col min-h-[calc(100vh-64px)]">
      <div className="p-4">
        <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 mb-6">
          <UserAvatar 
            user={profileData} 
            size="xl" 
            className="h-28 w-28 sm:h-36 sm:w-36 border-4 border-background shadow-lg ring-2 ring-primary"
          />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start space-x-3 mb-1 sm:mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold">{profileData.name || 'User'}</h1>
              {profileData.isCurrentUser && (
                <Link href="/profile/settings" legacyBehavior>
                  <Button variant="ghost" size="icon" className="text-muted-foreground h-8 w-8 sm:h-9 sm:w-9">
                    <Settings className="h-5 w-5" />
                    <span className="sr-only">Settings</span>
                  </Button>
                </Link>
              )}
            </div>
            <p className="text-base text-muted-foreground mb-2 sm:mb-3">@{profileData.username || 'username'}</p>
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
            {/* Placeholder for non-current user follow button */}
            {/* {!profileData.isCurrentUser && (
              <Button size="sm" className="shadow-sm">
                <UserPlus className="mr-2 h-4 w-4" /> Follow
              </Button>
            )} */}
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
            {/* Children (Posts, Followers, Following pages) will be rendered here by Next.js routing */}
            {children}
        </div>
      </Tabs>
    </div>
  );
}

// Removed export of mockUserProfile, as it's no longer the primary source
// export { mockUserProfileData as mockUserProfile };

    