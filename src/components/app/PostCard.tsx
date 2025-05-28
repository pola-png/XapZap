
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
    if (isLoadingAuth) return false; // Don't allow action if auth state is unknown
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
  };

  const handleShare = () => {
    if (!handleAuthenticationCheck("share posts")) return;
    alert("Share action: Sharing options would appear here!");
    // navigator.share({ title: 'Check out this post!', text: post.caption, url: window.location.href })
    //   .then(() => console.log('Successful share'))
    //   .catch((error) => console.log('Error sharing', error));
  };

  const handleSave = () => {
    if (!handleAuthenticationCheck("save posts")) return;
    alert("Save action: Post saved/unsaved!");
    // Toggle saved state
  };

  const handleCommentInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCommentText(e.target.value);
  };

  const handleCommentSubmit = () => {
    if (!handleAuthenticationCheck("comment on posts")) return;
    if (!commentText.trim()) return;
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
            priority={post.id === 'post1' || post.id === 'post2'}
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

      <CardContent className="p-3 sm:p-4 space-y-2">
        <div className="flex items-center space-x-2 sm:space-x-3 text-muted-foreground">
          <Button variant="ghost" size="icon" onClick={handleLike} className="p-1 h-auto -ml-2">
            <Heart className={cn('h-6 w-6', isLiked ? 'fill-red-500 text-red-500' : '')} />
            <span className="sr-only">Like</span>
          </Button>
          <Button variant="ghost" size="icon" className="p-1 h-auto" onClick={handleCommentInputFocus}>
            <MessageCircle className="h-6 w-6" />
            <span className="sr-only">Comment</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={handleVoiceCommentRecord} className={cn("p-1 h-auto", isRecordingComment ? "text-primary" : "")}>
            <Mic className={cn('h-6 w-6', isRecordingComment ? "fill-primary" : "")} />
            <span className="sr-only">Record Voice Comment</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={handleShare} className="p-1 h-auto">
            <Send className="h-6 w-6" />
            <span className="sr-only">Share</span>
          </Button>
          <div className="flex-grow" />
          <Button variant="ghost" size="icon" onClick={handleSave} className="p-1 h-auto -mr-2">
            <Bookmark className="h-6 w-6" />
            <span className="sr-only">Save</span>
          </Button>
        </div>
        
        <div className="flex items-center space-x-4 text-sm">
            {likesCount > 0 && (
                <p className="font-semibold">{likesCount.toLocaleString()} like{likesCount !== 1 ? 's' : ''}</p>
            )}
            {typeof post.viewsCount === 'number' && post.viewsCount > 0 && (
                <div className="flex items-center text-muted-foreground">
                    <BarChart2 className="h-4 w-4 mr-1" strokeWidth={2}/>
                    <span>{post.viewsCount.toLocaleString()} view{post.viewsCount !== 1 ? 's' : ''}</span>
                </div>
            )}
        </div>

        {post.commentsCount > 0 && (
            <Link href={`/post/${post.id}/comments`} legacyBehavior>
                <a className="text-sm text-muted-foreground mt-1 block hover:underline">
                    View all {post.commentsCount} comment{post.commentsCount !== 1 ? 's' : ''}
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
          placeholder={currentUser ? (isRecordingComment ? "Recording voice comment..." : "Add a comment...") : "Sign in to comment..."}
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
