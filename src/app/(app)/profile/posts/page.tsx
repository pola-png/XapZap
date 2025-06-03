
'use client';

import type { Post, User } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, MessageCircle, ImageIcon, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export default function UserPostsPage() {
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      // If no user, posts will remain empty and loading might stop sooner or show relevant message.
      if (!user) {
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (firebaseUser) {
      setIsLoading(true);
      const fetchUserPosts = async () => {
        try {
          const postsCollectionRef = collection(db, 'posts');
          const q = query(
            postsCollectionRef,
            where('authorId', '==', firebaseUser.uid),
            orderBy('timestamp', 'desc')
          );
          const querySnapshot = await getDocs(q);
          const posts: Post[] = [];
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            const postAuthor: User = {
              id: data.authorId,
              name: data.authorName,
              username: data.authorUsername,
              avatarUrl: data.authorAvatarUrl,
              // dataAiHint for author avatar can be added if stored or defaulted
            };
            posts.push({
              id: doc.id,
              author: postAuthor,
              caption: data.caption,
              imageUrl: data.imageUrl,
              voiceNoteUrl: data.voiceNoteUrl,
              voiceNoteDuration: data.voiceNoteDuration,
              likesCount: data.likesCount || 0,
              commentsCount: data.commentsCount || 0,
              viewsCount: data.viewsCount || 0,
              shareCount: data.shareCount || 0,
              savesCount: data.savesCount || 0,
              voiceNotesCount: data.voiceNotesCount || 0,
              // Convert Firestore Timestamp to ISO string if it exists, otherwise keep as is or handle
              timestamp: data.timestamp instanceof Timestamp ? data.timestamp.toDate().toISOString() : data.timestamp,
              dataAiHint: data.dataAiHint,
              // isLiked, isSaved, comments, voiceNotes would typically be fetched on demand or with more complex queries
            } as Post);
          });
          setUserPosts(posts);
        } catch (error) {
          console.error("Error fetching user posts:", error);
          toast({
            title: "Error Fetching Posts",
            description: "Could not load your posts. Please try again later.",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
      };
      fetchUserPosts();
    } else {
      // No user logged in, ensure posts are cleared and not loading.
      setUserPosts([]);
      setIsLoading(false); 
    }
  }, [firebaseUser, toast]);


  if (isLoading) {
     return (
        <div className="pt-0 sm:pt-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-px sm:gap-0.5 bg-border animate-pulse">
                {Array.from({ length: 6 }).map((_, i) => ( // Fixed number of skeletons
                    <div key={`skeleton-${i}`} className="aspect-square bg-muted"></div>
                ))}
            </div>
        </div>
     );
  }

  if (!firebaseUser) {
    return (
         <div className="py-20 text-center text-muted-foreground flex flex-col items-center justify-center h-[calc(100vh-350px)]">
            <ImageIcon className="h-12 w-12 mb-4 text-muted-foreground/70" />
            <h3 className="text-lg font-medium">Sign In to View Posts</h3>
            <p className="text-sm">Please sign in to see your posts.</p>
            <Button variant="link" asChild className="mt-4">
                <Link href="/auth/sign-in?redirect=/profile/posts">Sign In</Link>
            </Button>
        </div>
    );
  }
  
  if (userPosts.length === 0) {
    return (
        <div className="py-20 text-center text-muted-foreground flex flex-col items-center justify-center h-[calc(100vh-350px)]">
            <ImageIcon className="h-12 w-12 mb-4 text-muted-foreground/70" />
            <h3 className="text-lg font-medium">No Posts Yet</h3>
            <p className="text-sm">You haven't shared any posts. Create one!</p>
             <Button variant="default" asChild className="mt-4">
                <Link href="/upload">Create Post</Link>
            </Button>
        </div>
    );
  }

  return (
    <div className="pt-0 sm:pt-1">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-px sm:gap-0.5 bg-border">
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
              {!post.imageUrl && post.voiceNoteUrl && (
                <div className="flex items-center justify-center h-full bg-muted">
                  <Mic className="h-16 w-16 text-muted-foreground/50" />
                </div>
              )}
              {!post.imageUrl && !post.voiceNoteUrl && (
                 <div className="flex items-center justify-center h-full bg-muted p-4">
                  <p className="text-xs text-muted-foreground line-clamp-5 text-center">{post.caption || "Text Post"}</p>
                </div>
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

