
'use client';

import { useState, useEffect } from 'react';
import type { Post, User, VoiceNote, Comment } from '@/lib/types';
import PostCard from '@/components/app/PostCard';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { PlusCircle, Search, Bell, Users, TrendingUp, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { mockCurrentUser } from '@/lib/types'; // Still used for current user context in comments, etc.
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { auth, db } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';


export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('foryou');
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [generalNotificationCount, setGeneralNotificationCount] = useState(0); // Will be dynamic later
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      // In a real app, fetch generalNotificationCount for the user here if it depends on auth state
      // For now, we'll set a static mock count later or if there's an actual source for it.
    });
    // Simulate fetching initial notification count
    const mockNotificationTimer = setTimeout(() => {
        setGeneralNotificationCount(7);
    }, 600);

    return () => {
        unsubscribe();
        clearTimeout(mockNotificationTimer);
    }
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const postsCollectionRef = collection(db, 'posts');
        const q = query(postsCollectionRef, orderBy('timestamp', 'desc'));
        const querySnapshot = await getDocs(q);
        const fetchedPosts: Post[] = [];

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          const postAuthor: User = { // Construct author from post data
            id: data.authorId,
            name: data.authorName,
            username: data.authorUsername,
            avatarUrl: data.authorAvatarUrl,
            dataAiHint: 'profile picture' // Default, can be refined if stored
          };

          fetchedPosts.push({
            id: doc.id,
            author: postAuthor,
            caption: data.caption || null,
            imageUrl: data.imageUrl || null,
            voiceNoteUrl: data.voiceNoteUrl || null,
            voiceNoteDuration: data.voiceNoteDuration || null,
            likesCount: data.likesCount || 0,
            commentsCount: data.commentsCount || 0,
            viewsCount: data.viewsCount || 0,
            shareCount: data.shareCount || 0,
            savesCount: data.savesCount || 0,
            voiceNotesCount: data.voiceNotesCount || 0,
            timestamp: data.timestamp instanceof Timestamp ? data.timestamp.toDate().toISOString() : new Date().toISOString(),
            // comments and voiceNotes would typically be fetched on demand or with more complex queries for a feed
            comments: [], // Initialize as empty for feed view
            voiceNotes: [], // Initialize as empty for feed view
            isLiked: false, // Default, would be user-specific
            isSaved: false, // Default, would be user-specific
            dataAiHint: data.dataAiHint || (data.imageUrl ? 'user content' : 'text post'),
          } as Post);
        });
        setPosts(fetchedPosts);
      } catch (error) {
        console.error("Error fetching posts:", error);
        toast({
          title: "Error Fetching Feed",
          description: "Could not load posts. Please try refreshing.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, [toast]); // Removed currentUser dependency for now to fetch general posts

  const renderHeaderBadge = (count: number) => {
    if (isLoading || count === 0) return null;
    return (
      <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white leading-none">
        {count > 9 ? '9+' : count}
      </span>
    );
  };


  if (isLoading) {
    return (
      <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden">
        <header className="flex items-center justify-between p-3 border-b bg-background/95 backdrop-blur-sm z-10 sticky top-0">
          <h1 className="text-xl font-bold text-primary">XapZap</h1>
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Search className="h-5 w-5" /> <span className="sr-only">Search</span>
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 relative">
              <Bell className="h-5 w-5" /> {renderHeaderBadge(generalNotificationCount)} <span className="sr-only">Notifications</span>
            </Button>
          </div>
        </header>
        <div className="w-full max-w-xl mx-auto flex flex-col flex-1 min-h-0">
            <Tabs defaultValue="foryou" className="w-full flex flex-col flex-1 min-h-0">
              <div className="p-3 border-b bg-background">
                <TabsList className="grid w-full grid-cols-2 h-11">
                  <TabsTrigger value="foryou" className="h-full text-sm">
                    <Sparkles className="mr-2 h-4 w-4" /> For You
                  </TabsTrigger>
                  <TabsTrigger value="trending" className="h-full text-sm">
                    <TrendingUp className="mr-2 h-4 w-4" /> Trending
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="foryou" className="flex-1 flex flex-col min-h-0">
                <ScrollArea className="flex-1 bg-slate-50 dark:bg-zinc-900/50" hideScrollbar>
                  <div className="divide-y divide-border">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-4 space-y-3 animate-pulse bg-background">
                        <div className="flex items-center space-x-3">
                          <Skeleton className="h-10 w-10 rounded-full bg-muted" />
                          <div className="space-y-1">
                            <Skeleton className="h-4 w-32 rounded bg-muted" />
                            <Skeleton className="h-3 w-20 rounded bg-muted" />
                          </div>
                        </div>
                        <Skeleton className="h-4 w-full rounded bg-muted" />
                        <Skeleton className="min-h-[200px] w-full rounded-md bg-muted" />
                        <div className="mt-1.5 space-y-2">
                          <Skeleton className="h-8 w-full rounded bg-muted" />
                          <div className="flex items-center space-x-4">
                              <Skeleton className="h-4 w-16 rounded bg-muted" />
                              <Skeleton className="h-4 w-16 rounded bg-muted" />
                              <Skeleton className="h-4 w-16 rounded bg-muted" />
                          </div>
                        </div>
                         <div className="mt-3 p-3 h-10 bg-muted/40 border border-dashed border-muted-foreground/30 rounded-md"></div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
               <TabsContent value="trending" className="flex-1 flex flex-col min-h-0">
                 <ScrollArea className="flex-1 bg-slate-50 dark:bg-zinc-900/50" hideScrollbar>
                   <div className="text-center py-10 flex-1">Trending Posts Placeholder</div>
                 </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden"> 
      <header className="flex items-center justify-between p-3 border-b bg-background/95 backdrop-blur-sm z-10 sticky top-0">
        <h1 className="text-xl font-bold text-primary">XapZap</h1>
        <div className="flex items-center space-x-1">
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Search className="h-5 w-5" /> <span className="sr-only">Search</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 relative">
            <Bell className="h-5 w-5" /> {renderHeaderBadge(generalNotificationCount)} <span className="sr-only">Notifications</span>
          </Button>
        </div>
      </header>
      <div className="w-full max-w-xl mx-auto flex flex-col flex-1 min-h-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col flex-1 min-h-0">
            <div className="p-3 border-b bg-background">
              <TabsList className="grid w-full grid-cols-2 h-11">
                <TabsTrigger value="foryou" className="h-full text-sm data-[state=active]:text-primary data-[state=active]:font-semibold">
                  <Sparkles className="mr-2 h-4 w-4" /> For You
                </TabsTrigger>
                <TabsTrigger value="trending" className="h-full text-sm data-[state=active]:text-primary data-[state=active]:font-semibold">
                  <TrendingUp className="mr-2 h-4 w-4" /> Trending
                </TabsTrigger>
              </TabsList>
            </div>
            
              <TabsContent value="foryou" className="flex-1 flex flex-col min-h-0">
                {posts.length > 0 ? (
                  <ScrollArea className="flex-1 bg-slate-50 dark:bg-zinc-900/50" hideScrollbar>
                    <div className="divide-y divide-border">
                      {posts.map((post) => (
                        <PostCard key={post.id} post={post} />
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="flex flex-col items-center justify-center flex-1 text-center p-6">
                    <Users className="h-16 w-16 text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-semibold">Welcome to XapZap!</h3>
                    <p className="text-muted-foreground mt-2 mb-6">
                      It's a bit quiet here. Why not create the first post?
                    </p>
                    <Button asChild>
                      <Link href="/upload">
                        <PlusCircle className="mr-2 h-5 w-5" />
                        Create Post
                      </Link>
                    </Button>
                  </div>
                )}
              </TabsContent>
              <TabsContent value="trending" className="flex-1 flex flex-col min-h-0">
                {posts.length > 0 ? (
                   <ScrollArea className="flex-1 bg-slate-50 dark:bg-zinc-900/50" hideScrollbar>
                     <div className="divide-y divide-border">
                        {/* For trending, show a subset or differently sorted posts. Here, just reversing a slice. */}
                        {posts.slice(0, Math.min(5, posts.length)).reverse().map((post) => ( 
                          <PostCard key={`trending-${post.id}`} post={post} />
                        ))}
                     </div>
                  </ScrollArea>
                ) : (
                  <div className="flex flex-col items-center justify-center flex-1 text-center p-6">
                    <TrendingUp className="h-16 w-16 text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-semibold">No Trending Posts Yet</h3>
                    <p className="text-muted-foreground mt-2 mb-6">
                      Check back later to see what's popular!
                    </p>
                  </div>
                )}
              </TabsContent>
          </Tabs>
        </div>
    </div>
  );
}

    