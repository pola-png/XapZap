
'use client';

import PostCard from '@/components/app/PostCard';
import type { Post, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Search, Bell, Image as ImageIcon } from 'lucide-react'; // ImageIcon for no posts
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { mockCurrentUser } from '@/lib/types'; // For authoring new posts

const mockUser1: User = { id: 'user1', name: 'Alice Wonderland', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' };
const mockUser2: User = { id: 'user2', name: 'Bob The Builder', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'man construction' };


const initialMockPosts: Post[] = [
  {
    id: 'post1',
    author: mockUser1,
    caption: 'Beautiful sunset today! 🌅\nWhat a view!\n#nature #sunset #beautiful',
    imageUrl: 'https://placehold.co/600x600.png',
    dataAiHint: 'sunset landscape',
    likesCount: 120,
    commentsCount: 15,
    timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(), // 2 hours ago
    isLiked: false,
  },
  {
    id: 'post2',
    author: mockUser2,
    caption: 'Just finished a new project. So proud of the team! 🚀 #work #project #success',
    imageUrl: 'https://placehold.co/600x600.png',
    dataAiHint: 'team celebration',
    likesCount: 250,
    commentsCount: 30,
    timestamp: new Date(Date.now() - 3600 * 1000 * 24 * 1).toISOString(), // 1 day ago
    isLiked: true,
  },
  {
    id: 'post3',
    author: mockUser1,
    caption: 'Exploring the city streets. So much to see! 🏙️ #travel #citylife #adventure',
    imageUrl: 'https://placehold.co/600x400.png',
    dataAiHint: 'city street',
    likesCount: 95,
    commentsCount: 12,
    timestamp: new Date(Date.now() - 3600 * 1000 * 24 * 3).toISOString(), // 3 days ago
    isLiked: false,
  },
];

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const fetchPosts = () => {
      const storedNewPost = localStorage.getItem('newlyCreatedPost');
      let currentPosts = initialMockPosts;
      if (storedNewPost) {
        try {
          const newPost: Post = JSON.parse(storedNewPost);
          const authorForNewPost = newPost.author || mockCurrentUser;
          
          currentPosts = [
            { ...newPost, author: authorForNewPost, id: newPost.id || `new-${Date.now()}` }, 
            ...initialMockPosts // Add to initial mock posts, not just an empty array
          ];
          localStorage.removeItem('newlyCreatedPost');
        } catch (error) {
          console.error("Error parsing new post from localStorage:", error);
        }
      }
      setPosts(currentPosts);
      setIsLoading(false);
    };

    // Simulate API delay
    const timer = setTimeout(fetchPosts, 300);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-xl px-0">
        <header className="flex items-center justify-between p-4 sticky top-0 bg-background/95 backdrop-blur-sm z-10 border-b mb-1">
          <h1 className="text-3xl font-bold text-primary">XapZap</h1>
          <div className="flex items-center space-x-1">
             <Button variant="ghost" size="icon" className="h-9 w-9" asChild>
              <Link href="/search" aria-label="Search">
                <Search className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" asChild>
              <Link href="/notifications" aria-label="Notifications">
                <Bell className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </header>
        <div className="divide-y divide-border">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-background p-4 animate-pulse">
              <div className="flex items-center space-x-3 mb-3">
                <div className="h-10 w-10 rounded-full bg-muted"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 rounded bg-muted"></div>
                  <div className="h-3 w-1/4 rounded bg-muted"></div>
                </div>
              </div>
              <div className="h-60 w-full rounded bg-muted mb-3"></div>
              <div className="space-y-1">
                <div className="h-4 w-full rounded bg-muted"></div>
                <div className="h-4 w-3/4 rounded bg-muted"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-xl px-0"> 
      <header className="flex items-center justify-between p-4 sticky top-0 bg-background/95 backdrop-blur-sm z-10 border-b mb-1">
        <h1 className="text-3xl font-bold text-primary">XapZap</h1>
        <div className="flex items-center space-x-1">
           <Button variant="ghost" size="icon" className="h-9 w-9" asChild>
            <Link href="/search" aria-label="Search">
              <Search className="h-5 w-5" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" asChild>
            <Link href="/notifications" aria-label="Notifications">
              <Bell className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </header>
      
      {posts.length > 0 ? (
        <div className="divide-y divide-border"> 
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 px-4 flex flex-col items-center justify-center h-[calc(100vh-200px)]"> {/* Adjust height */}
          <ImageIcon className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="mt-2 text-lg font-medium">No posts yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Start by creating a new post or follow people to see their updates here.
          </p>
          <Button asChild className="mt-6">
            <Link href="/upload">Create Post</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
