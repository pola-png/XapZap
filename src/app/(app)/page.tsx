import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PostCard from "@/components/app/PostCard";
import type { Post } from "@/lib/types";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

// Mock data for posts
const mockPosts: Post[] = [
  {
    id: "1",
    user: { id: "u1", username: "naturelover", name: "Alex Green", avatarUrl: "https://placehold.co/100x100.png?a=1", bio: "Exploring the world" },
    text: "Beautiful sunset today! 🌅 #nature #sunset #beautiful",
    imageUrl: "https://placehold.co/600x600.png?a=2",
    likes: 120,
    comments: [],
    viewCount: 1500,
    shares: 15,
    createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(), // 2 hours ago
    isLiked: false,
    isSaved: true,
  },
  {
    id: "2",
    user: { id: "u2", username: "foodiegal", name: "Bella Cuisina", avatarUrl: "https://placehold.co/100x100.png?a=3", bio: "Pasta la vista, baby!" },
    text: "Cooked up a storm today! This pasta was divine. 🍝 Who wants the recipe?",
    imageUrl: "https://placehold.co/600x600.png?a=4",
    likes: 250,
    comments: [],
    viewCount: 3200,
    shares: 30,
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(), // 5 hours ago
    isLiked: true,
    isSaved: false,
  },
  {
    id: "3",
    user: { id: "u3", username: "techwiz", name: "Casey Bytes", avatarUrl: "https://placehold.co/100x100.png?a=5", bio: "Coding the future." },
    text: "Just launched my new app! Check it out. Link in bio. #tech #innovation #startup",
    imageUrl: "https://placehold.co/600x600.png?a=6",
    likes: 500,
    comments: [],
    viewCount: 10000,
    shares: 100,
    createdAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(), // 1 day ago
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
  // In a real app, these would be fetched from an API
  const forYouPosts = mockPosts; 
  const trendingPosts = [...mockPosts].reverse(); // Simple mock for trending

  return (
    <div className="container mx-auto max-w-2xl px-0 md:px-4 py-4">
      <div className="flex items-center justify-between px-4 mb-4 md:px-0">
        <h1 className="text-2xl font-bold text-primary">XapZap</h1>
        {/* Future: Search or Notification Icons */}
      </div>
      <Tabs defaultValue="foryou" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="foryou">For You</TabsTrigger>
          <TabsTrigger value="trending">Trending</TabsTrigger>
        </TabsList>
        <TabsContent value="foryou">
          <Suspense fallback={<FeedSkeleton />}>
            <div className="space-y-1 px-2 md:px-0">
              {forYouPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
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
