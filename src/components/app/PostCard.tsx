
'use client';

import type { Post, User } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { auth } from '@/lib/firebase'; 
import type { User as FirebaseUser } from 'firebase/auth'; 
import { onAuthStateChanged } from 'firebase/auth';
import { useToast } from "@/hooks/use-toast";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [formattedTimestamp, setFormattedTimestamp] = useState('');
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [commentText, setCommentText] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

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
    if (!currentUser) {
      toast({ title: "Authentication Required", description: "Please sign in to like posts.", variant: "destructive" });
      return;
    }
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
  };

  const handleCommentInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCommentText(e.target.value);
  };

  const handleCommentSubmit = () => {
    if (!currentUser) {
      toast({ title: "Authentication Required", description: "Please sign in to comment.", variant: "destructive" });
      return;
    }
    if (!commentText.trim()) return;
    console.log("Comment submitted:", commentText); 
    setCommentText('');
    toast({ title: "Comment Posted (Simulated)", description: "Your comment has been posted." });
  };
  
  const handleCommentInputFocus = () => {
    if (!currentUser) {
      toast({ title: "Authentication Required", description: "Please sign in to comment.", variant: "destructive" });
      (document.activeElement as HTMLElement)?.blur(); 
    }
  };

  const commentAuthor: User | null = currentUser ? {
    id: currentUser.uid,
    name: currentUser.displayName || 'User',
    username: currentUser.email?.split('@')[0] || 'user',
    avatarUrl: currentUser.photoURL || 'https://placehold.co/100x100.png',
    dataAiHint: 'profile current user'
  } : null;


  return (
    <Card className="overflow-hidden shadow-none rounded-none border-x-0 border-t-0">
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
        <div className="px-3 sm:px-4 pb-3 text-sm whitespace-pre-line">
          {post.caption}
        </div>
      )}

      {post.imageUrl && (
        <div className="w-full bg-muted"> {/* Container for the image, removed fixed aspect ratio */}
          <Image
            src={post.imageUrl}
            alt={post.caption || 'Post image'}
            width={600} // Nominal width for optimization
            height={400} // Nominal height (maintaining a 4:3 aspect ratio for optimization)
            sizes="(max-width: 640px) 100vw, 600px" // Adjust as needed for your layout
            style={{ width: '100%', height: 'auto', objectFit: 'contain' }} // Image scales to full width, height is auto, content is contained
            data-ai-hint={post.dataAiHint}
            className="sm:rounded-none" 
            priority={post.id === 'post1' || post.id === 'post2'} // Example for LCP
          />
        </div>
      )}

      <CardContent className="p-3 sm:p-4">
        <div className="flex items-center space-x-3 text-muted-foreground mb-2">
          <Button variant="ghost" size="icon" onClick={handleLike} className="p-1 h-auto -ml-2">
            <Heart className={cn('h-6 w-6', isLiked ? 'fill-red-500 text-red-500' : '')} />
            <span className="sr-only">Like</span>
          </Button>
          <Button variant="ghost" size="icon" className="p-1 h-auto" onClick={handleCommentInputFocus}>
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
        {post.commentsCount > 0 && (
            <Link href={`/post/${post.id}/comments`} legacyBehavior>
                <a className="text-sm text-muted-foreground mt-1 block hover:underline">
                    View all {post.commentsCount} comment{post.commentsCount !== 1 ? 's' : ''}
                </a>
            </Link>
        )}
      </CardContent>
      
      <CardFooter className="p-3 sm:p-4 pt-0 border-t border-transparent group-last:border-b-0">
        {currentUser && commentAuthor && <UserAvatar user={commentAuthor} size="sm" className="mr-2" />}
        {!currentUser && <div className="h-8 w-8 rounded-full bg-muted mr-2 flex-shrink-0"></div>}
        <input
          type="text"
          placeholder={currentUser ? "Add a comment..." : "Sign in to comment..."}
          className="flex-grow bg-transparent text-sm outline-none placeholder-muted-foreground border-none focus:ring-0"
          value={commentText}
          onChange={handleCommentInputChange}
          onFocus={handleCommentInputFocus}
          disabled={isLoadingAuth || !currentUser}
        />
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-primary font-semibold" 
          onClick={handleCommentSubmit}
          disabled={isLoadingAuth || !currentUser || !commentText.trim()}
        >
          Post
        </Button>
      </CardFooter>
    </Card>
  );
}
