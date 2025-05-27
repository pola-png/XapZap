
'use client';

import type { Post } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { mockUserProfile } from '../page'; // Import the mock user from the parent profile page
import { Heart, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

const generateMockPosts = (userId: string, count: number): Post[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `userpost-${i + 1}`,
    author: { id: userId, name: mockUserProfile.name, username: mockUserProfile.username, avatarUrl: mockUserProfile.avatarUrl },
    imageUrl: `https://placehold.co/300x300.png?text=Post+${i + 1}`,
    dataAiHint: `abstract geometric`, // Generic hint
    likesCount: Math.floor(Math.random() * 200),
    commentsCount: Math.floor(Math.random() * 50),
    timestamp: new Date(Date.now() - 3600 * 1000 * 24 * i).toISOString(),
  }));
};


export default function UserPostsPage() {
  const [userPosts, setUserPosts] = useState<Post[]>([]);

  useEffect(() => {
    // Simulate fetching user's posts
    if (mockUserProfile) {
      setUserPosts(generateMockPosts(mockUserProfile.id, mockUserProfile.postsCount || 9));
    }
  }, []);


  if (userPosts.length === 0) {
    return <div className="py-10 text-center text-muted-foreground">No posts yet.</div>;
  }

  return (
    <div className="pt-4"> {/* Add padding top if TabsList is not sticky or part of a shared layout element */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-1"> {/* Reduced gap */}
        {userPosts.map((post) => (
          <Link key={post.id} href={`/post/${post.id}`} legacyBehavior>
            <a className="group relative aspect-square block overflow-hidden">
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
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
                <div className="flex items-center text-white">
                  <Heart className="h-5 w-5 mr-1 fill-white" /> {post.likesCount}
                </div>
                <div className="flex items-center text-white">
                  <MessageCircle className="h-5 w-5 mr-1 fill-white" /> {post.commentsCount}
                </div>
              </div>
            </a>
          </Link>
        ))}
      </div>
    </div>
  );
}
