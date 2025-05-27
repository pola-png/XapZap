
'use client';

import type { Post } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { mockUserProfile } from '../page'; // Import from the main profile page
import { Heart, MessageCircle, ImageIcon, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

const generateMockPosts = (userId: string, count: number, authorDetails: Partial<User>): Post[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `userpost-${userId}-${i + 1}`,
    author: { 
        id: userId, 
        name: authorDetails.name || `User ${userId}`, 
        username: authorDetails.username || `user${userId}`, 
        avatarUrl: authorDetails.avatarUrl || 'https://placehold.co/100x100.png',
        dataAiHint: authorDetails.dataAiHint || 'profile avatar'
    },
    imageUrl: `https://placehold.co/400x400.png`, 
    dataAiHint: `abstract pattern ${i % 3 === 0 ? 'light' : i % 3 === 1 ? 'dark' : 'neutral'}`,
    likesCount: Math.floor(Math.random() * 300) + 10,
    commentsCount: Math.floor(Math.random() * 70) + 5,
    timestamp: new Date(Date.now() - 3600 * 1000 * 24 * (i + 1) * 3).toISOString(),
  }));
};


export default function UserPostsPage() {
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    // Simulate fetching user's posts
    if (mockUserProfile) {
      setUserPosts(generateMockPosts(mockUserProfile.id, mockUserProfile.postsCount || 12, mockUserProfile));
    }
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);


  if (isLoading) {
     return (
        <div className="pt-0 sm:pt-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-px sm:gap-0.5 bg-border animate-pulse">
                {Array.from({ length: mockUserProfile?.postsCount || 9 }).map((_, i) => (
                    <div key={`skeleton-${i}`} className="aspect-square bg-muted"></div>
                ))}
            </div>
        </div>
     );
  }

  if (userPosts.length === 0) {
    return (
        <div className="py-20 text-center text-muted-foreground flex flex-col items-center justify-center h-[calc(100vh-350px)]"> {/* Adjust height */}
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
            <a className="group relative aspect-square block overflow-hidden bg-background focus:outline-none focus:ring-1 focus:ring-primary focus:ring-offset-0">
              {post.imageUrl && (
                <Image
                  src={post.imageUrl}
                  alt={`Post by ${post.author.name}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  style={{objectFit:"cover"}}
                  className="transition-transform duration-300 group-hover:scale-105"
                  data-ai-hint={post.dataAiHint}
                />
              )}
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity flex items-center justify-center space-x-4 p-2">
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
