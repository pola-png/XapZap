
"use client";

import Image from 'next/image';
import { Heart, MessageCircle, Eye, Share2, Bookmark, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import UserAvatar from '@/components/app/UserAvatar';
import type { Post } from '@/lib/types';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [isSaved, setIsSaved] = useState(post.isSaved || false);
  const [displayLikes, setDisplayLikes] = useState(post.likes);
  const [timeAgo, setTimeAgo] = useState('');

  useEffect(() => {
    // Calculate time ago - simplified, use date-fns for production
    const postDate = new Date(post.createdAt);
    const now = new Date();
    const diffSeconds = Math.floor((now.getTime() - postDate.getTime()) / 1000);
    if (diffSeconds < 60) setTimeAgo(\`\${diffSeconds}s\`);
    else if (diffSeconds < 3600) setTimeAgo(\`\${Math.floor(diffSeconds / 60)}m\`);
    else if (diffSeconds < 86400) setTimeAgo(\`\${Math.floor(diffSeconds / 3600)}h\`);
    else setTimeAgo(\`\${Math.floor(diffSeconds / 86400)}d\`);
  }, [post.createdAt]);


  const handleLike = () => {
    setIsLiked(!isLiked);
    setDisplayLikes(isLiked ? displayLikes -1 : displayLikes + 1);
    // Add API call to update like status
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    // Add API call to update save status
  };

  return (
    <Card className="mb-4 overflow-hidden shadow-lg rounded-xl">
      <CardHeader className="flex flex-row items-center space-x-3 p-4">
        <UserAvatar user={post.user} size="md" />
        <div className="flex-1">
          <p className="font-semibold text-sm">{post.user.name}</p>
          <p className="text-xs text-muted-foreground">@{post.user.username} &bull; {timeAgo}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>View Profile</DropdownMenuItem>
            <DropdownMenuItem>Report Post</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="p-0">
        {post.text && <p className="px-4 pb-3 text-sm whitespace-pre-wrap">{post.text}</p>}
        {post.imageUrl && (
          <div className="relative aspect-square w-full">
            <Image 
              src={post.imageUrl} 
              alt="Post image" 
              layout="fill" 
              objectFit="cover" 
              data-ai-hint={post.dataAiHint || "social media post"}
            />
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col items-start p-0">
        <div className="flex w-full items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={handleLike} className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive">
              <Heart className={cn("h-5 w-5", isLiked ? "fill-destructive text-destructive" : "")} />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary">
              <MessageCircle className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary">
              <Share2 className="h-5 w-5" />
            </Button>
          </div>
          <Button variant="ghost" size="icon" onClick={handleSave} className="h-8 w-8 p-0 text-muted-foreground hover:text-accent">
            <Bookmark className={cn("h-5 w-5", isSaved ? "fill-accent text-accent" : "")} />
          </Button>
        </div>
        <div className="flex w-full items-center space-x-4 px-4 pb-3 text-xs text-muted-foreground">
          <span>{displayLikes.toLocaleString()} likes</span>
          <span>{post.comments.length.toLocaleString()} comments</span>
          <div className="flex items-center">
            <Eye className="mr-1 h-4 w-4" />
            <span>{post.viewCount.toLocaleString()} views</span>
          </div>
        </div>
        {/* Banner Ad Placeholder */}
        <div className="w-full bg-secondary p-3 text-center text-xs text-muted-foreground">
          Banner Ad Placeholder (AdMob)
        </div>
      </CardFooter>
    </Card>
  );
}
