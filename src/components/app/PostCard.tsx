
'use client';

import type { Post } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal } from 'lucide-react';
import { useState, useEffect } from 'react';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  
  // To avoid hydration mismatch for timestamp if it were dynamic
  const [formattedTimestamp, setFormattedTimestamp] = useState('');

  useEffect(() => {
    // Simulate relative time formatting (client-side only)
    // In a real app, use a library like date-fns formatDistanceToNow
    const postDate = new Date(post.timestamp);
    const now = new Date();
    const diffSeconds = Math.round((now.getTime() - postDate.getTime()) / 1000);

    if (diffSeconds < 60) {
      setFormattedTimestamp(`${diffSeconds}s ago`);
    } else if (diffSeconds < 3600) {
      setFormattedTimestamp(`${Math.floor(diffSeconds / 60)}m ago`);
    } else if (diffSeconds < 86400) {
      setFormattedTimestamp(`${Math.floor(diffSeconds / 3600)}h ago`);
    } else {
      setFormattedTimestamp(postDate.toLocaleDateString());
    }
  }, [post.timestamp]);


  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
    // Here you would typically call an API to update the like status
  };

  return (
    <Card className="mb-4 overflow-hidden shadow-md rounded-lg">
      <CardHeader className="flex flex-row items-center space-x-3 p-4">
        <Link href={`/profile/${post.author.username || post.author.id}`}>
          <UserAvatar user={post.author} size="md" />
        </Link>
        <div className="flex-1">
          <Link href={`/profile/${post.author.username || post.author.id}`} className="font-semibold text-sm hover:underline">
            {post.author.name || post.author.username}
          </Link>
          <p className="text-xs text-muted-foreground">{formattedTimestamp}</p>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-5 w-5" />
          <span className="sr-only">More options</span>
        </Button>
      </CardHeader>

      {post.imageUrl && (
        <div className="relative aspect-square w-full bg-muted">
          <Image
            src={post.imageUrl}
            alt={post.caption || 'Post image'}
            layout="fill"
            objectFit="cover"
            data-ai-hint={post.dataAiHint}
          />
        </div>
      )}

      <CardContent className="p-4">
        {post.caption && <p className="text-sm mb-2">{post.caption}</p>}
        <div className="flex items-center space-x-4 text-muted-foreground">
          <Button variant="ghost" size="sm" onClick={handleLike} className="p-1 h-auto">
            <Heart className={cn('mr-1 h-5 w-5', isLiked ? 'fill-red-500 text-red-500' : '')} />
            <span className="text-xs">{likesCount}</span>
          </Button>
          <Button variant="ghost" size="sm" className="p-1 h-auto">
            <MessageCircle className="mr-1 h-5 w-5" />
            <span className="text-xs">{post.commentsCount}</span>
          </Button>
          <Button variant="ghost" size="sm" className="p-1 h-auto">
            <Send className="mr-1 h-5 w-5" />
          </Button>
          <div className="flex-grow" />
          <Button variant="ghost" size="sm" className="p-1 h-auto">
            <Bookmark className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
      
      {/* Optional: Comment input section (simplified) */}
      <Separator />
      <CardFooter className="p-2">
         <UserAvatar user={post.author} size="sm" className="mr-2" /> {/* Placeholder for current user avatar */}
        <input
          type="text"
          placeholder="Add a comment..."
          className="flex-grow bg-transparent text-sm outline-none placeholder-muted-foreground"
        />
        <Button variant="ghost" size="sm" className="text-primary">Post</Button>
      </CardFooter>
    </Card>
  );
}

function cn(...inputs: Array<string | undefined | null | false>): string {
  return inputs.filter(Boolean).join(' ');
}
