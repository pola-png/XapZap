
'use client';

import type { Post } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { mockUserProfile } from '../page'; 
import { Heart, MessageCircle, ImageIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

const generateMockPosts = (userId: string, count: number): Post[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `userpost-${userId}-${i + 1}`, // More unique ID
    author: { id: userId, name: mockUserProfile.name, username: mockUserProfile.username, avatarUrl: mockUserProfile.avatarUrl },
    imageUrl: `https://placehold.co/400x400.png?text=Post+${i + 1}`, // Slightly larger placeholder
    dataAiHint: `abstract pattern ${i % 2 === 0 ? 'light' : 'dark'}`, // Varied hint
    likesCount: Math.floor(Math.random() * 300) + 10, // Ensure some likes
    commentsCount: Math.floor(Math.random() * 70) + 5, // Ensure some comments
    timestamp: new Date(Date.now() - 3600 * 1000 * 24 * (i + 1) * 3).toISOString(), // Spread out timestamps
  }));
};


export default function UserPostsPage() {
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    // Simulate fetching user's posts
    if (mockUserProfile) {
      setUserPosts(generateMockPosts(mockUserProfile.id, mockUserProfile.postsCount || 12)); // Default to 12 posts
    }
    const timer = setTimeout(() => setIsLoading(false), 300); // Simulate loading
    return () => clearTimeout(timer);
  }, []);


  if (isLoading) {
     return (
        <div className="pt-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-0.5 sm:gap-1">
                {Array.from({ length: mockUserProfile.postsCount || 9 }).map((_, i) => (
                    <div key={`skeleton-${i}`} className="aspect-square bg-muted animate-pulse"></div>
                ))}
            </div>
        </div>
     );
  }

  if (userPosts.length === 0) {
    return (
        <div className="py-20 text-center text-muted-foreground flex flex-col items-center">
            <ImageIcon className="h-12 w-12 mb-4 text-muted-foreground/70" />
            <h3 className="text-lg font-medium">No Posts Yet</h3>
            <p className="text-sm">This user hasn't shared any posts.</p>
        </div>
    );
  }

  return (
    <div className="pt-0 sm:pt-1"> {/* No top padding on mobile if tabs are edge-to-edge */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-px sm:gap-0.5 bg-border"> {/* Minimal gap, use bg-border for lines */}
        {userPosts.map((post) => (
          <Link key={post.id} href={`/post/${post.id}`} legacyBehavior>
            <a className="group relative aspect-square block overflow-hidden bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1">
              {post.imageUrl && (
                <Image
                  src={post.imageUrl}
                  alt={`Post by ${post.author.name}`}
                  layout="fill"
                  objectFit="cover"
                  className="transition-transform duration-300 group-hover:scale-105"
                  data-ai-hint={post.dataAiHint}
                />
              )}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity flex items-center justify-center space-x-4 p-2">
                <div className="flex items-center text-white text-xs sm:text-sm">
                  <Heart className="h-4 w-4 sm:h-5 sm:w-5 mr-1 fill-white" /> {post.likesCount}
                </div>
                <div className="flex items-center text-white text-xs sm:text-sm">
                  <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 mr-1 fill-white" /> {post.commentsCount}
                </div>
              </div>
            </a>
          </Link>
        ))}
      </div>
    </div>
  );
}
