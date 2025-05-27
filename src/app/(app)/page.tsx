
"use client"; // Required for useState and useEffect

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PostCard from "@/components/app/PostCard";
import type { Post } from "@/lib/types";
import { Suspense, useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Bell } from "lucide-react"; // Added Search and Bell icons
import { Button } from "@/components/ui/button"; // Added Button component

// Original mock data for posts
const initialMockPosts: Post[] = [
  {
    id: "1",
    user: { id: "u1", username: "naturelover", name: "Alex Green", avatarUrl: "https://placehold.co/100x100.png?a=1", bio: "Exploring the world" },
    text: "Beautiful sunset today! 🌅 #nature #sunset #beautiful",
    imageUrl: "https://placehold.co/600x600.png?a=2",
    dataAiHint: "sunset nature",
    likes: 120,
    comments: [],
    viewCount: 1500,
    shares: 15,
    createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(), 
    isLiked: false,
    isSaved: true,
  },
  {
    id: "2",
    user: { id: "u2", username: "foodiegal", name: "Bella Cuisina", avatarUrl: "https://placehold.co/100x100.png?a=3", bio: "Pasta la vista, baby!" },
    text: "Cooked up a storm today! This pasta was divine. 🍝 Who wants the recipe?",
    imageUrl: "https://placehold.co/600x600.png?a=4",
    dataAiHint: "pasta food",
    likes: 250,
    comments: [],
    viewCount: 3200,
    shares: 30,
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(), 
    isLiked: true,
    isSaved: false,
  },
  {
    id: "3",
    user: { id: "u3", username: "techwiz", name: "Casey Bytes", avatarUrl: "https://placehold.co/100x100.png?a=5", bio: "Coding the future." },
    text: "Just launched my new app! Check it out. Link in bio. #tech #innovation #startup",
    imageUrl: "https://placehold.co/600x600.png?a=6",
    dataAiHint: "tech computer",
    likes: 500,
    comments: [],
    viewCount: 10000,
    shares: 100,
    createdAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(), 
    isLiked: false,
    isSaved: false,
  },
];

function FeedSkeleton() {
  return (
    <div className="space-y-4 p-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-xl border bg-card text-card-foreground shadow-lg">
          <div className="flex items-center space-x-3 p-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
          <Skeleton className="h-4 w-[90%] mx-4 mb-3" />
          <Skeleton className="aspect-square w-full" />
          <div className="p-4 space-y-2">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-8" />
            </div>
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-10 w-full rounded-b-xl" />
        </div>
      ))}
    </div>
  );
}


export default function HomePage() {
  const [forYouPosts, setForYouPosts] = useState<Post[]>(initialMockPosts);
  // Trending posts can still be derived or managed separately if needed
  const trendingPosts = [...initialMockPosts].reverse(); 

  useEffect(() => {
    // Check for a newly created post from localStorage
    const newPostString = localStorage.getItem('newlyCreatedPost');
    if (newPostString) {
      try {
        const newPost: Post = JSON.parse(newPostString);
        // Add the new post to the beginning of the forYouPosts array
        setForYouPosts(prevPosts => [newPost, ...prevPosts.filter(p => p.id !== newPost.id)]); // Avoid duplicates if any
        localStorage.removeItem('newlyCreatedPost'); // Clear it after adding
      } catch (error) {
        console.error("Error parsing new post from localStorage:", error);
        localStorage.removeItem('newlyCreatedPost'); // Clear if malformed
      }
    }
  }, []); // Empty dependency array means this runs once on mount

  return (
    <div className="container mx-auto max-w-2xl px-0 md:px-4 py-4">
      <div className="flex items-center justify-between px-4 mb-4 md:px-0">
        <h1 className="text-2xl font-bold text-primary">XapZap</h1>
        <div className="flex items-center space-x-1">
          <Button variant="ghost" size="icon" aria-label="Search">
            <Search className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <Tabs defaultValue="foryou" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="foryou">For You</TabsTrigger>
          <TabsTrigger value="trending">Trending</TabsTrigger>
        </TabsList>
        <TabsContent value="foryou">
          <Suspense fallback={<FeedSkeleton />}>
            <div className="space-y-1 px-2 md:px-0">
              {forYouPosts.length > 0 ? (
                forYouPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))
              ) : (
                <div className="text-center text-muted-foreground py-10">
                  <p className="text-lg">No posts yet.</p>
                  <p>Follow people or check back later!</p>
                </div>
              )}
            </div>
          </Suspense>
        </TabsContent>
        <TabsContent value="trending">
           <Suspense fallback={<FeedSkeleton />}>
            <div className="space-y-1 px-2 md:px-0">
              {trendingPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </Suspense>
        </TabsContent>
      </Tabs>
    </div>
  );
}
