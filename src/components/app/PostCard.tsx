
'use client';

import type { Post, User } from '@/lib/types'; // Assuming mockCurrentUser is also in types or imported separately
import { mockCurrentUser } from '@/lib/types'; // Import mockCurrentUser for comment avatar
import Image from 'next/image';
import Link from 'next/link';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';


interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  
  const [formattedTimestamp, setFormattedTimestamp] = useState('');

  useEffect(() => {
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
      setFormattedTimestamp(postDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
    }
  }, [post.timestamp]);


  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
    // API call to update like status
  };

  return (
    <Card className="overflow-hidden shadow-none rounded-none border-x-0 border-t-0"> {/* Removed mb-4, rounded-lg and shadow-md, adjusted borders for divide-y */}
      <CardHeader className="flex flex-row items-center space-x-3 p-3 sm:p-4">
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

      {post.caption && (
        <div className="px-3 sm:px-4 pb-2 text-sm whitespace-pre-line">
          {post.caption}
        </div>
      )}

      {post.imageUrl && (
        <div className="relative aspect-[4/3] sm:aspect-square w-full bg-muted"> {/* Common aspect ratios */}
          <Image
            src={post.imageUrl}
            alt={post.caption || 'Post image'}
            fill
            sizes="(max-width: 640px) 100vw, 600px" // Basic sizes, can be refined
            style={{ objectFit: 'cover' }}
            data-ai-hint={post.dataAiHint}
            className="sm:rounded-none" // Ensure no rounding if card is edge-to-edge
            priority={post.id === 'post1' || post.id === 'post2'} // Prioritize first few images
          />
        </div>
      )}

      <CardContent className="p-3 sm:p-4">
        <div className="flex items-center space-x-3 text-muted-foreground mb-2">
          <Button variant="ghost" size="icon" onClick={handleLike} className="p-1 h-auto -ml-2">
            <Heart className={cn('h-6 w-6', isLiked ? 'fill-red-500 text-red-500' : '')} />
            <span className="sr-only">Like</span>
          </Button>
          <Button variant="ghost" size="icon" className="p-1 h-auto">
            <MessageCircle className="h-6 w-6" />
            <span className="sr-only">Comment</span>
          </Button>
          <Button variant="ghost" size="icon" className="p-1 h-auto">
            <Send className="h-6 w-6" />
            <span className="sr-only">Share</span>
          </Button>
          <div className="flex-grow" />
          <Button variant="ghost" size="icon" className="p-1 h-auto -mr-2">
            <Bookmark className="h-6 w-6" />
            <span className="sr-only">Save</span>
          </Button>
        </div>
        
        {likesCount > 0 && (
           <p className="text-sm font-semibold mb-1">{likesCount.toLocaleString()} like{likesCount !== 1 ? 's' : ''}</p>
        )}
        {/* Caption removed from here */}
        {post.commentsCount > 0 && (
            <Link href={`/post/${post.id}/comments`} legacyBehavior>
                <a className="text-sm text-muted-foreground mt-1 block hover:underline">
                    View all {post.commentsCount} comment{post.commentsCount !== 1 ? 's' : ''}
                </a>
            </Link>
        )}
      </CardContent>
      
      <CardFooter className="p-3 sm:p-4 pt-0 border-t border-transparent group-last:border-b-0">
         <UserAvatar user={mockCurrentUser} size="sm" className="mr-2" /> {/* Placeholder for current user avatar */}
        <input
          type="text"
          placeholder="Add a comment..."
          className="flex-grow bg-transparent text-sm outline-none placeholder-muted-foreground border-none focus:ring-0"
        />
        <Button variant="ghost" size="sm" className="text-primary font-semibold">Post</Button>
      </CardFooter>
    </Card>
  );
}
