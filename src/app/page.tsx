
'use client';

import { useState, useEffect } from 'react';
import type { Post } from '@/lib/types';
import PostCard from '@/components/app/PostCard';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { PlusCircle, Search, Bell, Users, TrendingUp, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { mockCurrentUser } from '@/lib/types'; 
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { auth } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';

const initialMockPosts: Post[] = [
  {
    id: 'post1',
    author: { id: 'user1', name: 'Alice Wonderland', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' },
    caption: 'Beautiful day at the park! 🌳☀️ #nature #sunny #blessed',
    imageUrl: 'https://placehold.co/600x400.png',
    dataAiHint: 'park landscape',
    likesCount: 125,
    commentsCount: 12,
    viewsCount: 1052,
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), 
    isLiked: false,
  },
  {
    id: 'post2',
    author: { id: 'user2', name: 'Bob The Builder', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'man construction' },
    caption: 'Just finished a new project. Feeling accomplished! 🔨 #DIY #construction',
    imageUrl: 'https://placehold.co/600x450.png',
    dataAiHint: 'tools workshop',
    likesCount: 230,
    commentsCount: 25,
    viewsCount: 2480,
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(), 
    isLiked: true,
  },
  {
    id: 'post3',
    author: { id: 'user3', name: 'Charlie Chaplin', username: 'charliec', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'vintage man' },
    caption: 'A cup of coffee and a good book. Perfect morning. ☕📚',
    imageUrl: 'https://placehold.co/600x400.png',
    dataAiHint: 'coffee book',
    likesCount: 98,
    commentsCount: 8,
    viewsCount: 870,
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), 
    isLiked: false,
  },
   {
    id: 'post4',
    author: { id: 'user4', name: 'Diana Prince', username: 'dianap', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman hero' },
    caption: 'Exploring new horizons. The world is full of wonders! 🌍✨ #travel #adventure',
    imageUrl: 'https://placehold.co/600x420.png',
    dataAiHint: 'mountain sunset',
    likesCount: 180,
    commentsCount: 15,
    viewsCount: 1500,
    timestamp: new Date(Date.now() - 3600000 * 48).toISOString(), 
    isLiked: true,
  },
  {
    id: 'post5-voicenote',
    author: { id: 'user1', name: 'Alice Wonderland', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' },
    caption: 'Quick update thought! Let me know what you think.',
    voiceNoteUrl: 'mock_voice_note.mp3', 
    voiceNoteDuration: '0:32',
    likesCount: 75,
    commentsCount: 7,
    viewsCount: 550,
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString(), 
    isLiked: false,
  },
  {
    id: 'post6-image-and-voicenote',
    author: { id: 'user2', name: 'Bob The Builder', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'man construction' },
    caption: 'Explaining this blueprint. Check out the image and listen to my thoughts.',
    imageUrl: 'https://placehold.co/600x300.png',
    dataAiHint: 'blueprint technical',
    voiceNoteUrl: 'mock_voice_note_2.mp3', 
    voiceNoteDuration: '1:15',
    likesCount: 92,
    commentsCount: 11,
    viewsCount: 980,
    timestamp: new Date(Date.now() - 3600000 * 8).toISOString(), 
    isLiked: true,
  },
];


export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('foryou');
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      // We don't necessarily need to set isLoading to false here,
      // as the posts loading has its own timer.
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      let currentPosts = [...initialMockPosts];
      const newPostJson = localStorage.getItem('newlyCreatedPost');
      if (newPostJson) {
        try {
          const newPost: Post = JSON.parse(newPostJson);
          // If newPost.author is not set (e.g., from a simplified upload), use mockCurrentUser or logged-in user
          const postAuthor = newPost.author || (currentUser ? {
            id: currentUser.uid,
            name: currentUser.displayName || 'Anonymous User',
            username: currentUser.email?.split('@')[0] || 'anonymous',
            avatarUrl: currentUser.photoURL || mockCurrentUser.avatarUrl,
            dataAiHint: 'profile picture'
          } : mockCurrentUser );
          
          const postWithCorrectAuthor: Post = {
            ...newPost,
            author: postAuthor, 
            timestamp: newPost.timestamp || new Date().toISOString(),
            dataAiHint: newPost.dataAiHint || (newPost.imageUrl ? 'user uploaded' : 'text post'),
            likesCount: newPost.likesCount || 0,
            commentsCount: newPost.commentsCount || 0,
            viewsCount: newPost.viewsCount || 0,
          };
          currentPosts = [postWithCorrectAuthor, ...currentPosts];
          localStorage.removeItem('newlyCreatedPost');
        } catch (error) {
          console.error("Error parsing new post from localStorage:", error);
        }
      }
      setPosts(currentPosts);
      setIsLoading(false);
    }, 500); 

    return () => clearTimeout(timer);
  }, [currentUser]); // Add currentUser to dependencies if postAuthor logic uses it

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen">
        <header className="flex items-center justify-between p-3 border-b bg-background/95 backdrop-blur-sm z-10">
          <h1 className="text-xl font-bold text-primary">XapZap</h1>
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Search className="h-5 w-5" /> <span className="sr-only">Search</span>
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Bell className="h-5 w-5" /> <span className="sr-only">Notifications</span>
            </Button>
          </div>
        </header>
        <Tabs defaultValue="foryou" className="w-full flex flex-col flex-grow"> {/* Add Tabs wrapper here */}
          <div className="p-3 border-b bg-background"> {/* Keep this div for styling if needed */}
            <TabsList className="grid w-full grid-cols-2 h-11">
              <TabsTrigger value="foryou" className="h-full text-sm">
                <Sparkles className="mr-2 h-4 w-4" /> For You
              </TabsTrigger>
              <TabsTrigger value="trending" className="h-full text-sm">
                <TrendingUp className="mr-2 h-4 w-4" /> Trending
              </TabsTrigger>
            </TabsList>
          </div>
          <ScrollArea className="flex-1">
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
                  <Skeleton className="h-6 w-24 rounded bg-muted mt-1" /> 
                  <div className="flex items-center space-x-4">
                      <Skeleton className="h-4 w-16 rounded bg-muted" />
                      <Skeleton className="h-4 w-16 rounded bg-muted" />
                      <Skeleton className="h-4 w-16 rounded bg-muted" />
                  </div>
                   <div className="mt-3 p-3 h-10 bg-muted/40 border border-dashed border-muted-foreground/30 rounded-md"></div> 
                </div>
              ))}
            </div>
          </ScrollArea>
        </Tabs> {/* Close Tabs wrapper here */}
      </div>
    );
  }
  
  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between p-3 border-b bg-background/95 backdrop-blur-sm z-10 sticky top-0">
        <h1 className="text-xl font-bold text-primary">XapZap</h1>
        <div className="flex items-center space-x-1">
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Search className="h-5 w-5" /> <span className="sr-only">Search</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Bell className="h-5 w-5" /> <span className="sr-only">Notifications</span>
          </Button>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col flex-grow">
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

        <ScrollArea className="flex-1 bg-slate-50 dark:bg-zinc-900/50">
          <TabsContent value="foryou">
            {posts.length > 0 ? (
              <div className="divide-y divide-border">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[calc(100vh-240px)] text-center p-6">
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
          <TabsContent value="trending">
            {/* For now, trending shows the same posts, but reversed for a slight difference */}
            {posts.length > 0 ? (
              <div className="divide-y divide-border">
                {posts.slice(0,3).reverse().map((post) => ( 
                  <PostCard key={`trending-${post.id}`} post={post} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[calc(100vh-240px)] text-center p-6">
                <TrendingUp className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-xl font-semibold">No Trending Posts Yet</h3>
                <p className="text-muted-foreground mt-2 mb-6">
                  Check back later to see what's popular!
                </p>
              </div>
            )}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}

