
'use client';

import type { Post, User } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, BarChart2, PlayCircle, PauseCircle, Mic } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { auth } from '@/lib/firebase'; 
import type { User as FirebaseUser } from 'firebase/auth'; 
import { onAuthStateChanged } from 'firebase/auth';
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';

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
  const router = useRouter();

  const [isVoiceNotePlaying, setIsVoiceNotePlaying] = useState(false);
  const [isRecordingComment, setIsRecordingComment] = useState(false);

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

  const handleAuthenticationCheck = (actionDescription: string) => {
    if (isLoadingAuth) return false; 
    if (!currentUser) {
      toast({ 
        title: "Authentication Required", 
        description: `Please sign in to ${actionDescription}.`, 
        variant: "destructive",
        duration: 3000,
      });
      router.push('/auth/sign-in?redirect=' + window.location.pathname);
      return false;
    }
    return true;
  };

  const handleLike = () => {
    if (!handleAuthenticationCheck("like posts")) return;
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
     // In a real app, you'd also update this in your backend (Firestore)
  };

  const handleShare = () => {
    if (!handleAuthenticationCheck("share posts")) return;
    // For a real share, you might use navigator.share if available or open a share modal
    toast({ title: "Share Post", description: "Sharing options would appear here! (Simulated)" });
  };

  const handleSave = () => {
    if (!handleAuthenticationCheck("save posts")) return;
    // Toggle saved state and update backend
    toast({ title: "Post Saved", description: "This post has been added to your saved items! (Simulated)" });
  };

  const handleCommentInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCommentText(e.target.value);
  };

  const handleCommentSubmit = () => {
    if (!handleAuthenticationCheck("comment on posts")) return;
    if (!commentText.trim()) return;
    // In a real app, submit the comment to your backend (Firestore)
    console.log("Comment submitted (simulated):", commentText); 
    setCommentText('');
    toast({ title: "Comment Posted (Simulated)", description: "Your comment has been posted." });
  };
  
  const handleCommentInputFocus = () => {
    if (!currentUser && !isLoadingAuth) {
       if (!handleAuthenticationCheck("comment on posts")) {
         (document.activeElement as HTMLElement)?.blur();
         return;
       }
    }
  };

  const toggleVoiceNotePlay = () => {
    if (post.voiceNoteUrl) {
      setIsVoiceNotePlaying(!isVoiceNotePlaying);
      console.log(isVoiceNotePlaying ? "Pausing" : "Playing" + " voice note (simulated):", post.voiceNoteUrl);
       // Add actual audio playback logic here in a real app
    }
  };

  const handleVoiceCommentRecord = () => {
    if (!handleAuthenticationCheck("record voice comments")) return;
    setIsRecordingComment(!isRecordingComment);
    toast({ 
        title: isRecordingComment ? "Voice Comment Recording Stopped (Simulated)" : "Voice Comment Recording Started (Simulated)", 
        description: isRecordingComment ? "Recording would be saved/processed." : "Tap again to stop."
    });
    console.log(isRecordingComment ? "Stopping" : "Starting" + " voice comment recording (simulated)");
  };

  const commentAuthor: User | null = currentUser ? {
    id: currentUser.uid,
    name: currentUser.displayName || 'User',
    username: currentUser.email?.split('@')[0] || 'user',
    avatarUrl: currentUser.photoURL || 'https://placehold.co/100x100.png',
    dataAiHint: 'profile current user'
  } : null;

  return (
    <Card className="overflow-hidden shadow-none rounded-none border-x-0 border-t-0 bg-background">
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
        <div className="w-full bg-muted">
          <Image
            src={post.imageUrl}
            alt={post.caption || 'Post image'}
            width={600} 
            height={400} 
            sizes="(max-width: 640px) 100vw, 600px"
            style={{ width: '100%', height: 'auto', objectFit: 'contain' }}
            data-ai-hint={post.dataAiHint}
            className="sm:rounded-none" 
            priority={post.id === 'post1' || post.id === 'post2'} // Prioritize loading for early posts
          />
        </div>
      )}

      {post.voiceNoteUrl && (
        <div className="px-3 sm:px-4 py-3">
          <div className="flex items-center space-x-3 p-3 rounded-lg border bg-muted/50 hover:bg-muted transition-colors cursor-pointer" onClick={toggleVoiceNotePlay}>
            {isVoiceNotePlaying ? <PauseCircle className="h-8 w-8 text-primary" /> : <PlayCircle className="h-8 w-8 text-primary" />}
            <div className="flex-1">
              <div className="text-sm font-medium">Voice Note</div>
              <div className="w-full bg-muted-foreground/20 h-1.5 rounded-full mt-1 overflow-hidden">
                <div className={cn("h-full bg-primary transition-all duration-300", isVoiceNotePlaying ? "w-1/2" : "w-0")}></div> {/* Visual simulation of progress */}
              </div>
            </div>
            {post.voiceNoteDuration && <span className="text-xs text-muted-foreground">{post.voiceNoteDuration}</span>}
          </div>
        </div>
      )}

      <CardContent className="p-3 sm:p-4 space-y-3"> {/* Increased space-y for better separation */}
        <div className="flex items-center space-x-1 sm:space-x-2 text-muted-foreground">
          {/* Like Button with Count */}
          <Button
            variant="ghost"
            onClick={handleLike}
            className={cn(
              "flex items-center p-1 h-auto -ml-1.5 group rounded-full hover:bg-pink-100 dark:hover:bg-pink-900/30",
              isLiked ? "text-pink-600 dark:text-pink-500" : "text-muted-foreground hover:text-pink-600 dark:hover:text-pink-500"
            )}
            aria-pressed={isLiked}
            disabled={isLoadingAuth && !currentUser}
          >
            <Heart className={cn('h-5 w-5 sm:h-6 sm:w-6 mr-1.5', isLiked ? 'fill-current' : 'group-hover:fill-pink-500/50')} />
            {likesCount > 0 && (
              <span className={cn("text-xs sm:text-sm font-medium", isLiked ? "" : "group-hover:text-pink-600 dark:group-hover:text-pink-500")}>
                {likesCount.toLocaleString()}
              </span>
            )}
            <span className="sr-only">Like post, {likesCount.toLocaleString()} likes</span>
          </Button>

          {/* Comment Button */}
          <Button variant="ghost" size="icon" className="p-1 h-auto rounded-full hover:bg-primary/10" onClick={handleCommentInputFocus}  disabled={isLoadingAuth && !currentUser}>
            <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="sr-only">Comment</span>
          </Button>

          {/* Voice Comment Button */}
          <Button variant="ghost" size="icon" onClick={handleVoiceCommentRecord} className={cn("p-1 h-auto rounded-full hover:bg-primary/10", isRecordingComment ? "text-primary" : "")} disabled={isLoadingAuth && !currentUser}>
            <Mic className={cn('h-5 w-5 sm:h-6 sm:w-6', isRecordingComment ? "fill-primary" : "")} />
            <span className="sr-only">Record Voice Comment</span>
          </Button>
          
          {/* Views Display - BEFORE Share */}
          {typeof post.viewsCount === 'number' && post.viewsCount > 0 && (
            <div className="flex items-center text-muted-foreground p-1 h-auto text-xs sm:text-sm ml-1 sm:ml-0">
              <BarChart2 className="h-4 w-4 sm:h-5 sm:w-5 mr-1" strokeWidth={1.5}/>
              <span>{post.viewsCount.toLocaleString()}</span>
              <span className="sr-only">{post.viewsCount.toLocaleString()} views</span>
            </div>
          )}

          {/* Share Button */}
          <Button variant="ghost" size="icon" onClick={handleShare} className="p-1 h-auto rounded-full hover:bg-primary/10" disabled={isLoadingAuth && !currentUser}>
            <Send className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="sr-only">Share</span>
          </Button>

          <div className="flex-grow" /> {/* Spacer */}

          {/* Save Button */}
          <Button variant="ghost" size="icon" onClick={handleSave} className="p-1 h-auto -mr-1.5 rounded-full hover:bg-primary/10" disabled={isLoadingAuth && !currentUser}>
            <Bookmark className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="sr-only">Save</span>
          </Button>
        </div>
        
        {/* This div is no longer needed as likes and views are in the actions row
        <div className="flex items-center space-x-4 text-sm">
        </div>
        */}

        {post.commentsCount > 0 && (
            <Link href={`/post/${post.id}/comments`} legacyBehavior> {/* In a real app, this might be /posts/${post.id} */}
                <a className="text-sm text-muted-foreground block hover:underline">
                    View all {post.commentsCount.toLocaleString()} comment{post.commentsCount !== 1 ? 's' : ''}
                </a>
            </Link>
        )}
         {/* Banner Ad Placeholder */}
        <div className="mt-3 p-3 bg-muted/40 border border-dashed border-muted-foreground/30 rounded-md text-center text-xs text-muted-foreground">
            Banner Ad Placeholder
        </div>
      </CardContent>
      
      <CardFooter className="p-3 sm:p-4 pt-0 border-t border-transparent group-last:border-b-0">
        {currentUser && commentAuthor && <UserAvatar user={commentAuthor} size="sm" className="mr-2 flex-shrink-0" />}
        {!currentUser && !isLoadingAuth && <div className="h-8 w-8 rounded-full bg-muted mr-2 flex-shrink-0"></div>}
        {isLoadingAuth && <div className="h-8 w-8 rounded-full bg-muted mr-2 flex-shrink-0 animate-pulse"></div>}
        
        <input
          type="text"
          placeholder={isLoadingAuth ? "Loading..." : (currentUser ? (isRecordingComment ? "Recording voice comment..." : "Add a comment...") : "Sign in to comment...")}
          className="flex-grow bg-transparent text-sm outline-none placeholder-muted-foreground border-none focus:ring-0"
          value={commentText}
          onChange={handleCommentInputChange}
          onFocus={handleCommentInputFocus}
          disabled={isLoadingAuth || !currentUser || isRecordingComment}
        />
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-primary font-semibold ml-2" 
          onClick={handleCommentSubmit}
          disabled={isLoadingAuth || !currentUser || !commentText.trim() || isRecordingComment}
        >
          Post
        </Button>
      </CardFooter>
    </Card>
  );
}

