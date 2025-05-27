
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import PostCard from "@/components/app/PostCard"; // Assuming PostCard can be reused
import type { Post } from "@/lib/types";

// Mock data for user's posts - replace with actual data fetching
const mockUserPosts: Post[] = [
  {
    id: "userpost1",
    user: { id: "currentUser", username: "myusername", name: "My Full Name", avatarUrl: "https://placehold.co/100x100.png?p=1" },
    text: "Just enjoying a lovely day out! #sunny #goodvibes",
    imageUrl: "https://placehold.co/600x400.png?up=1",
    likes: 75,
    comments: [],
    viewCount: 1200,
    shares: 5,
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(), // 5 hours ago
    isLiked: false,
    isSaved: true,
  },
  {
    id: "userpost2",
    user: { id: "currentUser", username: "myusername", name: "My Full Name", avatarUrl: "https://placehold.co/100x100.png?p=1" },
    text: "My latest creation in the kitchen. So proud! 🍳",
    imageUrl: "https://placehold.co/600x400.png?up=2",
    likes: 110,
    comments: [],
    viewCount: 2500,
    shares: 12,
    createdAt: new Date(Date.now() - 3600 * 1000 * 28).toISOString(), // 28 hours ago
    isLiked: true,
    isSaved: false,
  },
];


export default function UserPostsPage() {
  return (
    <div className="container mx-auto max-w-2xl px-0 md:px-4 py-4">
      <div className="flex items-center mb-6 px-4 md:px-0">
        <Button variant="ghost" size="icon" className="mr-2" asChild>
          <Link href="/profile">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">My Posts</h1>
      </div>
      
      {mockUserPosts.length > 0 ? (
        <div className="space-y-1 px-2 md:px-0">
          {mockUserPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="text-center text-muted-foreground py-10">
          <p className="text-lg">You haven't made any posts yet.</p>
          <p>Share your thoughts and moments with the world!</p>
        </div>
      )}
    </div>
  );
}

    