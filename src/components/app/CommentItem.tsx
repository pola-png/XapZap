'use client';

import type { Comment, User } from '@/lib/types';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Heart, MessageSquare, MoreHorizontal } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn, formatCount } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { auth } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { useRouter } from 'next/navigation';

interface CommentItemProps {
  comment: Comment;
  postId: string; // To help with potential backend calls or unique key generation for replies
  level?: number; // For indentation of replies
  onReply?: (commentToReplyTo: Comment) => void; // Callback to handle reply action
}

export default function CommentItem({ comment: initialComment, postId, level = 0, onReply }: CommentItemProps) {
  const [comment, setComment] = useState<Comment>(initialComment);
  const [isLiked, setIsLiked] = useState(initialComment.isLiked || false);
  const [likesCount, setLikesCount] = useState(initialComment.likesCount);
  const [formattedTimestamp, setFormattedTimestamp] = useState('');
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setComment(initialComment);
    setIsLiked(initialComment.isLiked || false);
    setLikesCount(initialComment.likesCount);
  }, [initialComment]);
  
  useEffect(() => {
    const commentDate = new Date(comment.timestamp);
    const now = new Date();
    const diffSeconds = Math.round((now.getTime() - commentDate.getTime()) / 1000);

    if (diffSeconds < 5) setFormattedTimestamp('Just now');
    else if (diffSeconds < 60) setFormattedTimestamp(`${diffSeconds}s ago`);
    else if (diffSeconds < 3600) setFormattedTimestamp(`${Math.floor(diffSeconds / 60)}m ago`);
    else if (diffSeconds < 86400) setFormattedTimestamp(`${Math.floor(diffSeconds / 3600)}h ago`);
    else if (diffSeconds < 86400 * 7) setFormattedTimestamp(`${Math.floor(diffSeconds / 86400)}d ago`);
    else setFormattedTimestamp(commentDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
  }, [comment.timestamp]);

  const handleAuthenticationCheck = (actionDescription: string) => {
    if (isLoadingAuth) {
      toast({ title: "Loading...", description: "Please wait while we check your session.", duration: 2000 });
      return false;
    }
    if (!currentUser) {
      toast({
        title: "Authentication Required",
        description: `Please sign in to ${actionDescription}.`,
        variant: "destructive",
        action: <Button variant="outline" size="sm" onClick={() => router.push('/auth/sign-in')}>Sign In</Button>,
      });
      return false;
    }
    return true;
  };

  const handleLikeComment = () => {
    if (!handleAuthenticationCheck("like comments")) return;
    
    const newLikedState = !isLiked;
    const newLikesCount = newLikedState ? likesCount + 1 : likesCount - 1;
    setIsLiked(newLikedState);
    setLikesCount(newLikesCount);
    // In a real app, you would update this in the backend
    // For demo, we update the comment object in the parent's state if possible, or just local state.
    console.log(`Comment ${comment.id} ${newLikedState ? 'liked' : 'unliked'}. New count: ${newLikesCount}`);
  };

  const handleReplyClick = () => {
    if (!handleAuthenticationCheck("reply to comments")) return;
    if (onReply) {
      onReply(comment);
    } else {
      toast({ title: "Reply (Simulated)", description: `Replying to ${comment.author.name}'s comment.` });
    }
  };

  return (
    <div className={cn("flex space-x-2 py-2", level > 0 ? `ml-${level * 4} sm:ml-${level * 6}`: '')}>
      <UserAvatar user={comment.author} size="sm" className="mt-1 flex-shrink-0" />
      <div className="flex-1">
        <div className="bg-muted/60 dark:bg-muted/40 rounded-xl px-3 py-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-xs hover:underline cursor-pointer">
              {comment.author.name || comment.author.username}
            </span>
            {/* Placeholder for more actions like edit/delete */}
            {/* <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground">
              <MoreHorizontal size={14} />
            </Button> */}
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-line">{comment.text}</p>
        </div>
        <div className="flex items-center space-x-2 text-xs text-muted-foreground px-1 pt-1">
          <span>{formattedTimestamp}</span>
          <button
            onClick={handleLikeComment}
            className={cn(
              "font-medium hover:underline",
              isLiked ? "text-primary" : "text-muted-foreground"
            )}
          >
            Like
          </button>
          <button onClick={handleReplyClick} className="font-medium hover:underline">Reply</button>
          {likesCount > 0 && (
            <div className="flex items-center">
              <Heart className={cn("h-3 w-3", isLiked ? "fill-primary text-primary" : "text-muted-foreground")} />
              <span className="ml-0.5">{formatCount(likesCount)}</span>
            </div>
          )}
        </div>

        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {comment.replies.map((reply) => (
              <CommentItem 
                key={reply.id} 
                comment={reply} 
                postId={postId} 
                level={level + 1} 
                onReply={onReply}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}