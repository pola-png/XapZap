
'use client';

import { useState, useEffect } from 'react';
import type { Post, User, VoiceNote, Comment } from '@/lib/types';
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
import { cn } from '@/lib/utils';


const generateMockComments = (postId: string, baseTimestamp: Date): Comment[] => {
  const users: User[] = [
    { id: 'user1', name: 'Alice Wonderland', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' },
    { id: 'user2', name: 'Bob The Builder', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'man construction' },
    mockCurrentUser,
    { id: 'user3', name: 'Charlie Chaplin', username: 'charliec', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'vintage man' },
  ];

  return [
    {
      id: `comment-${postId}-1`,
      author: users[0],
      text: "This is a great post! Really insightful.",
      timestamp: new Date(baseTimestamp.getTime() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours before post
      likesCount: 15,
      isLiked: false,
      replies: [
        {
          id: `reply-${postId}-1-1`,
          author: users[1],
          text: "I agree, learned a lot!",
          timestamp: new Date(baseTimestamp.getTime() - 1000 * 60 * 60 * 1.5).toISOString(),
          likesCount: 5,
          isLiked: true,
        },
        {
          id: `reply-${postId}-1-2`,
          author: users[2], // mockCurrentUser
          text: "Thanks for sharing your thoughts, Bob!",
          timestamp: new Date(baseTimestamp.getTime() - 1000 * 60 * 60 * 1).toISOString(),
          likesCount: 2,
          isLiked: false,
          replies: [
            {
              id: `reply-${postId}-1-2-1`,
              author: users[1],
              text: "Anytime, Alex!",
              timestamp: new Date(baseTimestamp.getTime() - 1000 * 60 * 30).toISOString(),
              likesCount: 1,
              isLiked: false,
            }
          ]
        }
      ]
    },
    {
      id: `comment-${postId}-2`,
      author: users[3],
      text: "Could you elaborate on the second point?",
      timestamp: new Date(baseTimestamp.getTime() - 1000 * 60 * 45).toISOString(), // 45 mins before post
      likesCount: 8,
      isLiked: false,
    }
  ];
};


const generateMockVoiceNotes = (postId: string, count: number): VoiceNote[] => {
  const users: User[] = [
    mockCurrentUser,
    { id: 'user1', name: 'Alice W.', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' },
    { id: 'user2', name: 'Bob B.', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'man construction' },
  ];
  return Array.from({ length: count }, (_, i) => {
    const author = users[i % users.length];
    const durationSeconds = Math.floor(Math.random() * 90) + 15; // 15s to 105s
    return {
      id: `vn-${postId}-${i + 1}`,
      author,
      url: `mock_voice_note_${postId}_${i + 1}.mp3`,
      duration: `${Math.floor(durationSeconds / 60)}:${(durationSeconds % 60).toString().padStart(2, '0')}`,
      timestamp: new Date(Date.now() - 3600000 * (i + 1)).toISOString(),
      likesCount: Math.floor(Math.random() * 50),
      isLiked: Math.random() > 0.7,
    };
  });
};


const initialMockPosts: Post[] = [
  {
    id: 'post1',
    author: { id: 'user1', name: 'Alice Wonderland', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' },
    caption: 'Beautiful day at the park! 🌳☀️ #nature #sunny #blessed. What a lovely experience, shared with friends and family. Enjoying the sunshine and fresh air.',
    imageUrl: 'https://placehold.co/600x400.png',
    dataAiHint: 'park landscape',
    likesCount: 1250,
    comments: generateMockComments('post1', new Date(Date.now() - 3600000 * 2)),
    commentsCount: 2 + 2 + 1, // 2 top level, 2 replies to first, 1 reply to nested
    viewsCount: 10520,
    shareCount: 55,
    savesCount: 22,
    voiceNotesCount: 3,
    voiceNotes: generateMockVoiceNotes('post1', 3),
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    isLiked: false,
    isSaved: false,
  },
  {
    id: 'post2',
    author: { id: 'user2', name: 'Bob The Builder', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'man construction' },
    caption: 'Just finished a new project. Feeling accomplished! 🔨 #DIY #construction. This took a lot of effort but the result is fantastic.',
    imageUrl: 'https://placehold.co/600x450.png',
    dataAiHint: 'tools workshop',
    likesCount: 2300000, 
    comments: generateMockComments('post2', new Date(Date.now() - 3600000 * 5)).slice(0,1), // Fewer comments for this post
    commentsCount: 1 + 2,
    viewsCount: 24800,
    shareCount: 120,
    savesCount: 105,
    voiceNotesCount: 0,
    voiceNotes: [],
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    isLiked: true,
    isSaved: true,
  },
  {
    id: 'post3',
    author: { id: 'user3', name: 'Charlie Chaplin', username: 'charliec', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'vintage man' },
    caption: 'A cup of coffee and a good book. Perfect morning. ☕📚',
    imageUrl: 'https://placehold.co/600x400.png',
    dataAiHint: 'coffee book',
    likesCount: 98,
    comments: [],
    commentsCount: 0,
    viewsCount: 870,
    shareCount: 15,
    savesCount: 5,
    voiceNotesCount: 5,
    voiceNotes: generateMockVoiceNotes('post3', 5),
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
    isLiked: false,
    isSaved: false,
  },
   {
    id: 'post4',
    author: { id: 'user4', name: 'Diana Prince', username: 'dianap', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman hero' },
    caption: 'Exploring new horizons. The world is full of wonders! 🌍✨ #travel #adventure',
    imageUrl: 'https://placehold.co/600x420.png',
    dataAiHint: 'mountain sunset',
    likesCount: 1800,
    comments: generateMockComments('post4', new Date(Date.now() - 3600000 * 48)),
    commentsCount: 2+2+1,
    viewsCount: 15000,
    shareCount: 70,
    savesCount: 30,
    timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
    isLiked: true,
    isSaved: true,
  },
  {
    id: 'post5-voicenote',
    author: { id: 'user1', name: 'Alice Wonderland', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' },
    caption: 'Quick update thought! Let me know what you think.',
    voiceNoteUrl: 'mock_voice_note.mp3',
    voiceNoteDuration: '0:32',
    likesCount: 75,
    comments: [],
    commentsCount: 0,
    viewsCount: 550,
    shareCount: 5,
    savesCount: 2,
    voiceNotesCount: 2,
    voiceNotes: generateMockVoiceNotes('post5-voicenote', 2),
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
    isLiked: false,
    isSaved: false,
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
    comments: generateMockComments('post6', new Date(Date.now() - 3600000 * 8)).slice(0,1),
    commentsCount: 1+2,
    viewsCount: 980,
    shareCount: 18,
    savesCount: 12,
    timestamp: new Date(Date.now() - 3600000 * 8).toISOString(),
    isLiked: true,
    isSaved: false,
  },
];


export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('foryou');
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [generalNotificationCount, setGeneralNotificationCount] = useState(7); // Mock count for header Bell icon

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      // In a real app, fetch generalNotificationCount for the user here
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
            comments: newPost.comments || [],
            commentsCount: newPost.commentsCount || 0,
            viewsCount: newPost.viewsCount || 0,
            shareCount: newPost.shareCount || 0,
            savesCount: newPost.savesCount || 0,
            voiceNotesCount: newPost.voiceNotesCount || 0,
            voiceNotes: newPost.voiceNotes || [],
            isSaved: newPost.isSaved || false,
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
  }, [currentUser]);

  const renderHeaderBadge = (count: number) => {
    if (isLoading || count === 0) return null; // Also check isLoading for consistency
    return (
      <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white leading-none">
        {count > 9 ? '9+' : count}
      </span>
    );
  };


  if (isLoading) {
    return (
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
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
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden"> 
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
                    {posts.slice(0,3).reverse().map((post) => ( 
                      <PostCard key={`trending-${post.id}`} post={post} />
                    ))}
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

