
'use client';

import type { Post, User, VoiceNote, Comment as CommentType } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import CommentItem from './CommentItem'; // Import the new CommentItem component
import {
  Heart, MessageCircle, Send, Bookmark, MoreHorizontal, BarChart2,
  PlayCircle, PauseCircle, Mic, StopCircle
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import React, { useState, useEffect, useRef } from 'react'; // Added React import
import { cn, formatCount } from '@/lib/utils';
import { auth } from '@/lib/firebase'; 
import type { User as FirebaseUser } from 'firebase/auth'; 
import { onAuthStateChanged } from 'firebase/auth';
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post: initialPost }: PostCardProps) {
  const [post, setPost] = useState<Post>(initialPost);
  const [isLiked, setIsLiked] = useState(initialPost.isLiked || false);
  const [likesCount, setLikesCount] = useState(initialPost.likesCount);
  const [savesCount, setSavesCount] = useState(initialPost.savesCount || 0);
  const [isSaved, setIsSaved] = useState(false); 
  const [formattedTimestamp, setFormattedTimestamp] = useState('');
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  
  const [newCommentText, setNewCommentText] = useState('');
  const [showReplyInputFor, setShowReplyInputFor] = useState<string | null>(null); // To manage which comment is being replied to
  const [replyText, setReplyText] = useState('');


  const { toast } = useToast();
  const router = useRouter();

  const [isVoiceNotePlaying, setIsVoiceNotePlaying] = useState(false); 
  const [activePlayingVoiceNoteId, setActivePlayingVoiceNoteId] = useState<string | null>(null); 
  
  const [isVoiceNoteDialogOpen, setIsVoiceNoteDialogOpen] = useState(false);
  const [isRecordingDialogVoiceNote, setIsRecordingDialogVoiceNote] = useState(false);

  const commentInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    setPost(initialPost);
    setIsLiked(initialPost.isLiked || false);
    setLikesCount(initialPost.likesCount);
    setSavesCount(initialPost.savesCount || 0);
    setIsSaved(false); 
  }, [initialPost]);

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

    if (diffSeconds < 5) setFormattedTimestamp('Just now');
    else if (diffSeconds < 60) setFormattedTimestamp(`${diffSeconds}s ago`);
    else if (diffSeconds < 3600) setFormattedTimestamp(`${Math.floor(diffSeconds / 60)}m ago`);
    else if (diffSeconds < 86400) setFormattedTimestamp(`${Math.floor(diffSeconds / 3600)}h ago`);
    else setFormattedTimestamp(postDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
  }, [post.timestamp]);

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

  const handleLike = () => {
    if (!handleAuthenticationCheck("like posts")) return;
    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    setLikesCount(newLikedState ? likesCount + 1 : likesCount - 1);
    // In a real app, update Firebase
    setPost(prevPost => ({ ...prevPost, isLiked: newLikedState, likesCount: newLikedState ? prevPost.likesCount + 1 : prevPost.likesCount - 1 }));
  };

  const handleShare = () => {
    if (!handleAuthenticationCheck("share posts")) return;
    toast({ title: "Share Post (Simulated)", description: "Post shared successfully!" });
    setPost(prevPost => ({ ...prevPost, shareCount: (prevPost.shareCount || 0) + 1 }));
  };

  const handleSave = () => {
    if (!handleAuthenticationCheck("save posts")) return;
    const newSavedState = !isSaved;
    setIsSaved(newSavedState);
    setSavesCount(newSavedState ? savesCount + 1 : savesCount - 1);
    // In a real app, update Firebase
    setPost(prevPost => ({ ...prevPost, savesCount: newSavedState ? (prevPost.savesCount || 0) + 1 : (prevPost.savesCount || 0) - 1 }));
    toast({ title: newSavedState ? "Post Saved (Simulated)" : "Post Unsaved (Simulated)" });
  };

  const handlePostNewComment = () => {
    if (!handleAuthenticationCheck("comment on posts")) return;
    if (!newCommentText.trim()) return;

    const newComment: CommentType = {
      id: `comment-${post.id}-${Date.now()}`,
      author: currentUser ? {
        id: currentUser.uid,
        name: currentUser.displayName || 'Current User',
        username: currentUser.email?.split('@')[0] || 'currentuser',
        avatarUrl: currentUser.photoURL || 'https://placehold.co/100x100.png',
        dataAiHint: 'profile current user'
      } : { id: 'anon', name: 'Anonymous', username: 'anon', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'anonymous person' }, // Fallback, should not happen if auth check passes
      text: newCommentText.trim(),
      timestamp: new Date().toISOString(),
      likesCount: 0,
      isLiked: false,
      replies: [],
    };

    setPost(prevPost => ({
      ...prevPost,
      comments: [...(prevPost.comments || []), newComment],
      commentsCount: (prevPost.commentsCount || 0) + 1,
    }));
    setNewCommentText('');
    toast({ title: "Comment Posted (Simulated)", description: "Your comment has been added." });
  };
  
  const handleCommentInputFocus = (e: React.FocusEvent<HTMLInputElement> | React.FocusEvent<HTMLTextAreaElement>) => {
    if (!currentUser && !isLoadingAuth) {
       if (!handleAuthenticationCheck("comment on posts")) {
         e.target.blur(); 
         return;
       }
    }
  };

  const toggleMainVoiceNotePlay = () => {
    if (post.voiceNoteUrl) {
      setIsVoiceNotePlaying(!isVoiceNotePlaying);
      console.log(isVoiceNotePlaying ? "Pausing" : "Playing" + " main voice note (simulated):", post.voiceNoteUrl);
    }
  };

  const handleVoiceNoteDialogToggle = () => {
    if (!handleAuthenticationCheck("view voice notes")) return;
    setIsVoiceNoteDialogOpen(!isVoiceNoteDialogOpen);
  };
  
  const handleIndividualVoiceNotePlayToggle = (vnId: string) => {
    setActivePlayingVoiceNoteId(prevId => prevId === vnId ? null : vnId);
    console.log(activePlayingVoiceNoteId === vnId ? "Pausing" : "Playing" + ` voice note ${vnId} (simulated)`);
  };

  const handleLikeIndividualVoiceNote = (vnId: string) => {
    if (!handleAuthenticationCheck("like voice notes")) return;
    setPost(prevPost => ({
      ...prevPost,
      voiceNotes: prevPost.voiceNotes?.map(vn => 
        vn.id === vnId 
        ? { ...vn, isLiked: !vn.isLiked, likesCount: vn.isLiked ? vn.likesCount - 1 : vn.likesCount + 1 }
        : vn
      )
    }));
    toast({ title: "Voice Note Like Toggled (Simulated)" });
  };

  const handleReplyToIndividualVoiceNote = (vnId: string) => {
     if (!handleAuthenticationCheck("reply to voice notes")) return;
    toast({ title: "Reply to Voice Note (Simulated)", description: `Replying to voice note ${vnId}. Input would appear here.` });
  };

  const handleToggleRecordDialogVoiceNote = () => {
    if (!handleAuthenticationCheck("record voice notes")) return;
    setIsRecordingDialogVoiceNote(!isRecordingDialogVoiceNote);
    if (!isRecordingDialogVoiceNote) {
        console.log("Started recording dialog voice note (simulated)");
    } else {
        console.log("Stopped recording dialog voice note, 'posted' (simulated)");
        const newMockVoiceNote: VoiceNote = {
            id: `vn-${post.id}-${(post.voiceNotes?.length || 0) + 1}`,
            author: currentUser ? { 
                id: currentUser.uid, 
                name: currentUser.displayName || 'You', 
                username: currentUser.email?.split('@')[0] || 'currentuser',
                avatarUrl: currentUser.photoURL || undefined,
                dataAiHint: "profile current user"
             } : {id:'unknown', name:'Unknown', username:'unknown', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'anonymous person'},
            url: 'mock_recorded_vn.mp3',
            duration: '0:15', 
            timestamp: new Date().toISOString(),
            likesCount: 0,
            isLiked: false
        };
        setPost(prev => ({
            ...prev,
            voiceNotes: [...(prev.voiceNotes || []), newMockVoiceNote],
            voiceNotesCount: (prev.voiceNotesCount || 0) + 1
        }));
        toast({title: "Voice Note Recorded (Simulated)", description: "Your voice note has been added."});
    }
  };
  
  const commentAuthor: User | null = currentUser ? {
    id: currentUser.uid,
    name: currentUser.displayName || 'User',
    username: currentUser.email?.split('@')[0] || 'user',
    avatarUrl: currentUser.photoURL || 'https://placehold.co/100x100.png',
    dataAiHint: 'profile current user'
  } : null;

  const handleReplyToComment = (commentToReplyTo: CommentType) => {
    if (!handleAuthenticationCheck("reply to comments")) return;
    setShowReplyInputFor(commentToReplyTo.id); // This would ideally focus an input field specific to this comment
    toast({ title: "Replying to Comment", description: `Write your reply to ${commentToReplyTo.author.name}.` });
    // For a real app, you'd show a dedicated input field for this reply.
    // For now, we'll use the main comment input for replies, but this is not ideal UX for threading.
    // A better approach would be a separate input field appearing under the comment being replied to.
    if (commentInputRef.current) {
      commentInputRef.current.focus();
      setNewCommentText(`@${commentToReplyTo.author.username} `); // Pre-fill for reply
    }
  };

  const handlePostReply = (parentId: string) => { // Simplified: assumes reply uses main input
    if (!handleAuthenticationCheck("reply to comments")) return;
    if (!newCommentText.trim()) return;

    const replyContent = newCommentText.replace(`@${post.comments?.find(c=>c.id===parentId)?.author.username || ''} `, '').trim();
    if (!replyContent) return;


    const newReply: CommentType = {
      id: `reply-${parentId}-${Date.now()}`,
      author: currentUser ? {
        id: currentUser.uid,
        name: currentUser.displayName || 'Current User',
        username: currentUser.email?.split('@')[0] || 'currentuser',
        avatarUrl: currentUser.photoURL || 'https://placehold.co/100x100.png',
        dataAiHint: 'profile current user'
      } : { id: 'anon', name: 'Anonymous', username: 'anon', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'anonymous person' },
      text: replyContent,
      timestamp: new Date().toISOString(),
      likesCount: 0,
      isLiked: false,
      replies: [],
    };

    const addReplyRecursive = (comments: CommentType[]): CommentType[] => {
      return comments.map(comment => {
        if (comment.id === parentId) {
          return { ...comment, replies: [...(comment.replies || []), newReply] };
        }
        if (comment.replies) {
          return { ...comment, replies: addReplyRecursive(comment.replies) };
        }
        return comment;
      });
    };
    
    setPost(prevPost => ({
      ...prevPost,
      comments: addReplyRecursive(prevPost.comments || []),
      commentsCount: (prevPost.commentsCount || 0) + 1, 
    }));
    setNewCommentText('');
    setShowReplyInputFor(null);
    toast({ title: "Reply Posted (Simulated)", description: "Your reply has been added." });
  };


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
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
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
          <div className="flex items-center space-x-3 p-3 rounded-lg border bg-muted/50 hover:bg-muted transition-colors cursor-pointer" onClick={toggleMainVoiceNotePlay}>
            {isVoiceNotePlaying ? <PauseCircle className="h-8 w-8 text-primary" /> : <PlayCircle className="h-8 w-8 text-primary" />}
            <div className="flex-1">
              <div className="text-sm font-medium">Voice Message</div>
              <div className="w-full bg-muted-foreground/20 h-1.5 rounded-full mt-1 overflow-hidden">
                <div className={cn("h-full bg-primary transition-all duration-300", isVoiceNotePlaying ? "w-1/2" : "w-0")}></div>
              </div>
            </div>
            {post.voiceNoteDuration && <span className="text-xs text-muted-foreground">{post.voiceNoteDuration}</span>}
          </div>
        </div>
      )}

      {/* Actions Row */}
      <div className="p-3 sm:p-4 flex items-center justify-between">
        <div className="flex items-center gap-x-1"> 
          <Button
            onClick={handleLike}
            variant="ghost"
            size="sm"
            className={cn(
              "flex items-center px-2.5 py-1.5 h-auto rounded-full group bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 gap-px",
              isLiked ? "text-pink-600 dark:text-pink-500" : "text-muted-foreground group-hover:text-pink-600 dark:group-hover:text-pink-500"
            )}
            aria-pressed={isLiked}
          >
            <Heart className={cn('h-[26px] w-[26px]', isLiked ? 'fill-current' : 'group-hover:fill-pink-500/20 dark:group-hover:fill-pink-500/30')} />
            {likesCount > 0 && (
              <span className={cn("text-sm font-medium ml-0.5", isLiked ? "" : "group-hover:text-pink-600 dark:group-hover:text-pink-500")}>
                {formatCount(likesCount)}
              </span>
            )}
            <span className="sr-only">Like post, {formatCount(likesCount)} likes</span>
          </Button>

          <Button 
            variant="ghost"
            size="sm"
            className={cn(
              "flex items-center px-2.5 py-1.5 h-auto rounded-full group bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 gap-px",
              "text-muted-foreground hover:text-primary/80 group-hover:text-primary"
            )}
            onClick={() => {
              if (!handleAuthenticationCheck("comment on posts")) return;
              commentInputRef.current?.focus();
            }}
          >
            <MessageCircle className="h-[26px] w-[26px] group-hover:fill-primary/20" />
            {typeof post.commentsCount === 'number' && post.commentsCount > 0 && (
                <span className="text-sm font-medium ml-0.5">
                    {formatCount(post.commentsCount)}
                </span>
            )}
            <span className="sr-only">Comment</span>
          </Button>
          
          <Button 
            onClick={handleVoiceNoteDialogToggle} 
            variant="ghost"
            size="sm"
            className={cn(
                "flex items-center px-2.5 py-1.5 h-auto rounded-full group bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 gap-px",
                "text-muted-foreground hover:text-primary/80 group-hover:text-primary"
            )}
          >
            <Mic className={cn('h-[26px] w-[26px] group-hover:fill-primary/20')} />
            {(post.voiceNotesCount || (post.voiceNotes && post.voiceNotes.length > 0)) && (
                <span className="text-sm font-medium ml-0.5">
                    {formatCount(post.voiceNotesCount || post.voiceNotes?.length || 0)}
                </span>
            )}
            <span className="sr-only">Voice Notes</span>
          </Button>
          
          <Button 
            onClick={handleShare} 
            variant="ghost"
            size="sm"
            className={cn(
                "flex items-center px-2.5 py-1.5 h-auto rounded-full group bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 gap-px",
                "text-muted-foreground hover:text-primary/80 group-hover:text-primary"
            )}
          >
            <Send className="h-[26px] w-[26px] group-hover:fill-primary/20" />
            {post.shareCount && post.shareCount > 0 && (
                <span className="text-sm font-medium ml-0.5">
                    {formatCount(post.shareCount)}
                </span>
            )}
            <span className="sr-only">Share</span>
          </Button>
        </div>

        <Button 
          onClick={handleSave} 
          variant="ghost"
          size="sm"
          className={cn(
              "flex items-center px-2.5 py-1.5 h-auto rounded-full group bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 gap-px",
              isSaved ? "text-primary dark:text-primary" : "text-muted-foreground hover:text-primary/80 group-hover:text-primary"
          )}
          aria-pressed={isSaved}
        >
          <Bookmark className={cn('h-[26px] w-[26px]', isSaved ? 'fill-current' : 'group-hover:fill-primary/20')} />
           {savesCount > 0 && (
              <span className={cn("text-sm font-medium ml-0.5", isSaved ? "" : "group-hover:text-primary")}>
                  {formatCount(savesCount)}
              </span>
          )}
          <span className="sr-only">Save</span>
        </Button>
      </div>
      
      {/* Views and Comments Link Row */}
      <div className="px-3 sm:px-4 pb-2 flex items-center justify-between text-sm">
        {(post.comments && post.comments.length > 0) ? (
            <span className="text-muted-foreground hover:underline cursor-pointer">
                View all {formatCount(post.commentsCount)} comment{post.commentsCount !== 1 ? 's' : ''}
            </span>
        ) : (
            <span className="text-muted-foreground">No comments yet.</span>
        )}
        {typeof post.viewsCount === 'number' && post.viewsCount > 0 && (
        <div className="flex items-center text-muted-foreground gap-px">
            <BarChart2 className="h-5 w-5" strokeWidth={1.5} />
            <span>{formatCount(post.viewsCount)}</span>
        </div>
        )}
      </div>

      {/* Comments Section */}
      <div className="px-3 sm:px-4 pb-2 space-y-2">
        <div className="space-y-1 max-h-[300px] overflow-y-auto pr-1"> {/* Added max-height and overflow for many comments */}
          {post.comments?.map((comment, index) => (
            <React.Fragment key={comment.id}>
              <CommentItem 
                comment={comment} 
                postId={post.id} 
                onReply={() => handleReplyToComment(comment)}
              />
              {/* Interstitial Ad Placeholder */}
              { (index + 1) % 3 === 0 && index < post.comments!.length -1 && ( // Show ad after every 3rd comment, but not after the last one
                 <div className="my-3 p-3 bg-accent/20 border border-dashed border-accent/50 rounded-md text-center text-xs text-accent-foreground/70">
                    Interstitial Ad Placeholder
                 </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Comment Input Area */}
      <CardFooter className="p-3 sm:p-4 pt-2 border-t">
        {currentUser && commentAuthor && <UserAvatar user={commentAuthor} size="sm" className="mr-2 flex-shrink-0" />}
        {!currentUser && !isLoadingAuth && <div className="h-8 w-8 rounded-full bg-muted mr-2 flex-shrink-0"></div>}
        {isLoadingAuth && <div className="h-8 w-8 rounded-full bg-muted mr-2 flex-shrink-0 animate-pulse"></div>}
        
        <Input
          ref={commentInputRef}
          id={`comment-input-${post.id}`}
          type="text"
          placeholder={isLoadingAuth ? "Loading..." : (currentUser ? (showReplyInputFor ? `Replying to ${post.comments?.find(c=>c.id===showReplyInputFor)?.author.name}...` : "Add a comment...") : "Sign in to comment...")}
          className="flex-grow bg-transparent text-sm outline-none placeholder-muted-foreground border-none focus:ring-0 h-8"
          value={newCommentText}
          onChange={(e) => setNewCommentText(e.target.value)}
          onFocus={handleCommentInputFocus}
          disabled={isLoadingAuth || !currentUser}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              if (showReplyInputFor) {
                handlePostReply(showReplyInputFor);
              } else {
                handlePostNewComment();
              }
            }
          }}
        />
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-primary font-semibold ml-2 h-8" 
          onClick={() => {
            if (showReplyInputFor) {
              handlePostReply(showReplyInputFor);
            } else {
              handlePostNewComment();
            }
          }}
          disabled={isLoadingAuth || !currentUser || !newCommentText.trim()}
        >
          Post
        </Button>
      </CardFooter>

      <Dialog open={isVoiceNoteDialogOpen} onOpenChange={setIsVoiceNoteDialogOpen}>
        <DialogContent className="sm:max-w-[480px] p-0">
          <DialogHeader className="p-6 pb-4">
            <DialogTitle>Voice Notes for Post</DialogTitle>
            <DialogDescription>Listen to voice notes or record your own.</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[50vh] px-6">
            <div className="space-y-4 pb-4">
              {(post.voiceNotes && post.voiceNotes.length > 0) ? post.voiceNotes.map((vn) => (
                <div key={vn.id} className="p-3 rounded-lg border bg-card flex flex-col space-y-2">
                  <div className="flex items-center space-x-2">
                    <UserAvatar user={vn.author} size="sm" />
                    <div>
                      <p className="text-xs font-medium">{vn.author.name}</p>
                      <p className="text-xs text-muted-foreground">{new Date(vn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 text-primary"
                      onClick={() => handleIndividualVoiceNotePlayToggle(vn.id)}
                    >
                      {activePlayingVoiceNoteId === vn.id ? <PauseCircle className="h-5 w-5"/> : <PlayCircle className="h-5 w-5"/>}
                    </Button>
                    <div className="flex-grow h-1.5 bg-muted-foreground/20 rounded-full overflow-hidden">
                         <div className={cn("h-full bg-primary transition-all duration-300", activePlayingVoiceNoteId === vn.id ? "w-1/3" : "w-0")}></div>
                    </div>
                    <span className="text-xs text-muted-foreground">{vn.duration}</span>
                  </div>
                  <div className="flex items-center justify-start space-x-2 pt-1">
                     <Button variant="ghost" size="sm" className="text-xs h-7 px-2 text-muted-foreground hover:text-pink-500 gap-1" onClick={() => handleLikeIndividualVoiceNote(vn.id)}>
                        <Heart className={cn("h-3.5 w-3.5", vn.isLiked ? "fill-pink-500 text-pink-500" : "")} /> 
                        {formatCount(vn.likesCount)}
                    </Button>
                    <Button variant="ghost" size="sm" className="text-xs h-7 px-2 text-muted-foreground hover:text-primary" onClick={() => handleReplyToIndividualVoiceNote(vn.id)}>
                        Reply
                    </Button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Mic className="h-10 w-10 mx-auto mb-2 opacity-50" />
                  No voice notes yet. Be the first to add one!
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="p-6 border-t bg-muted/50">
            <h3 className="text-sm font-medium mb-2">Record a new voice note</h3>
            <div className="flex items-center space-x-3 p-3 rounded-lg border bg-background">
                <Button 
                    variant="outline" 
                    size="icon" 
                    className={cn(
                        "h-10 w-10 text-primary-foreground hover:bg-primary/90",
                        isRecordingDialogVoiceNote ? "bg-red-500 hover:bg-red-600" : "bg-primary"
                    )}
                    onClick={handleToggleRecordDialogVoiceNote}
                >
                    {isRecordingDialogVoiceNote ? <StopCircle className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </Button>
                <div className="flex-1 text-sm text-muted-foreground h-8 flex items-center">
                    {isRecordingDialogVoiceNote ? (
                        <div className="flex items-center space-x-0.5 h-full animate-pulseWave">
                            <span className="w-1 h-2/5 bg-primary rounded-full"></span>
                            <span className="w-1 h-4/5 bg-primary rounded-full"></span>
                            <span className="w-1 h-3/5 bg-primary rounded-full"></span>
                            <span className="w-1 h-full bg-primary rounded-full"></span>
                            <span className="w-1 h-2/5 bg-primary rounded-full"></span>
                             <span className="ml-2 text-primary font-medium animate-none">Recording...</span>
                        </div>
                    ) : "Tap to start recording"}
                </div>
                 <Button size="sm" disabled={!isRecordingDialogVoiceNote} onClick={() => {
                     if (isRecordingDialogVoiceNote) handleToggleRecordDialogVoiceNote();
                 }}>Post</Button>
            </div>
            <style jsx>{`
              @keyframes pulseWave {
                0%, 100% { transform: scaleY(0.4); opacity: 0.7; }
                50% { transform: scaleY(1); opacity: 1; }
              }
              .animate-pulseWave span:not(.animate-none) { 
                animation: pulseWave 1.2s infinite ease-in-out;
                display: inline-block; 
              }
              .animate-pulseWave span:nth-child(1) { animation-delay: -0.4s; }
              .animate-pulseWave span:nth-child(2) { animation-delay: -0.2s; }
              .animate-pulseWave span:nth-child(3) { animation-delay: 0s; }
              .animate-pulseWave span:nth-child(4) { animation-delay: 0.2s; }
              .animate-pulseWave span:nth-child(5) { animation-delay: 0.4s; }
            `}</style>
          </div>
          <DialogFooter className="p-4 border-t">
            <DialogClose asChild>
              <Button type="button" variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

