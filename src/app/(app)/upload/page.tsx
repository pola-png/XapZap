
'use client';

import { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ImagePlus, X, Send, Loader2, ArrowLeft, UserCircle, LogIn } from 'lucide-react';
import NextImage from 'next/image';
import type { Post, User } from '@/lib/types';
// import { mockCurrentUser } from '@/lib/types'; // Will be replaced by Firebase user
import Link from 'next/link';
import { auth } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { useToast } from "@/hooks/use-toast";

export default function UploadPage() {
  const [caption, setCaption] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const router = useRouter();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setIsLoadingAuth(false);
      if (!user && !isLoadingAuth) { // If already checked and no user, redirect
        router.push('/auth/sign-in?redirect=/upload');
        toast({
          title: "Authentication Required",
          description: "Please sign in to create a post.",
          variant: "destructive"
        });
      }
    });
    return () => unsubscribe();
  }, [router, isLoadingAuth, toast]); // Added isLoadingAuth to dependency array

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      const newImagePreviews: string[] = [];
      const newImageFileObjects: File[] = [];

      files.forEach(file => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onloadend = () => {
            newImagePreviews.push(reader.result as string);
            // Check against current selectedImages + new ones to process
            if (selectedImages.length + newImagePreviews.length <= 5) {
                 setSelectedImages(prev => [...prev, reader.result as string]);
                 setImageFiles(prev => [...prev, file]);
            } else {
                toast({
                    title: "Image Limit Reached",
                    description: "You can select a maximum of 5 images.",
                    variant: "destructive"
                });
            }
          };
          reader.readAsDataURL(file);
        }
      });
      event.target.value = '';
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
    setImageFiles(imageFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!caption.trim() && selectedImages.length === 0) {
      toast({ title: "Empty Post", description: "Please add a caption or an image.", variant: "destructive" });
      return;
    }
    if (!firebaseUser) {
      toast({ title: "Not Authenticated", description: "Please sign in to post.", variant: "destructive" });
      router.push('/auth/sign-in?redirect=/upload');
      return;
    }

    setIsPosting(true);
    // Simulate API call for post creation
    // In a real app, you'd upload imageFiles to storage and then save post data
    await new Promise(resolve => setTimeout(resolve, 1000));

    const postAuthor: User = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || 'Anonymous User',
        username: firebaseUser.email?.split('@')[0] || 'anonymous',
        avatarUrl: firebaseUser.photoURL || 'https://placehold.co/100x100.png',
        dataAiHint: 'profile picture'
    };

    const newPost: Post = {
      id: `post-${Date.now()}`,
      author: postAuthor,
      caption: caption.trim() || null,
      imageUrl: selectedImages.length > 0 ? selectedImages[0] : undefined, 
      likesCount: 0,
      commentsCount: 0,
      timestamp: new Date().toISOString(),
      isLiked: false,
      dataAiHint: selectedImages.length > 0 ? 'user uploaded content' : 'text post',
    };

    localStorage.setItem('newlyCreatedPost', JSON.stringify(newPost));
    setIsPosting(false);
    toast({ title: "Post Created!", description: "Your post has been successfully created." });
    router.push('/'); 
  };
  
  if (isLoadingAuth) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-2 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!firebaseUser) {
    // This state might be briefly visible before redirect kicks in,
    // or if direct navigation happens and redirect is pending.
    return (
      <div className="container mx-auto max-w-xl px-4 py-8 flex flex-col items-center justify-center h-screen text-center">
        <UserCircle className="h-20 w-20 text-muted-foreground/40 mb-6" />
        <h2 className="text-2xl font-semibold mb-2">Create a Post</h2>
        <p className="text-muted-foreground mb-6 max-w-sm">
          You need to be signed in to share your moments. Please sign in or create an account.
        </p>
        <div className="flex gap-4">
           <Button asChild size="lg" className="shadow-md">
            <Link href="/auth/sign-in?redirect=/upload">
              <LogIn className="mr-2 h-5 w-5" /> Sign In
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild className="shadow-sm">
            <Link href="/auth/sign-up">Create Account</Link>
          </Button>
        </div>
      </div>
    );
  }


  return (
    <div className="container mx-auto max-w-xl px-0 sm:px-4 py-0 sm:py-8 h-screen flex flex-col">
      <header className="flex items-center p-4 border-b sm:border-none sticky top-0 bg-background/95 backdrop-blur-sm z-10 sm:relative">
        <Button variant="ghost" size="icon" className="mr-2 h-9 w-9" asChild>
          <Link href="/" aria-label="Back to home">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-xl font-semibold text-primary">Create New Post</h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4 p-4 flex-grow flex flex-col">
        <div className="flex-grow">
          <Label htmlFor="caption" className="sr-only">
            What's on your mind?
          </Label>
          <Textarea
            id="caption"
            placeholder="Write your caption here..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="min-h-[150px] sm:min-h-[120px] rounded-md shadow-sm focus:ring-primary focus:border-primary border-input focus:ring-1 resize-none text-base"
            disabled={isPosting}
          />
        </div>

        {selectedImages.length > 0 && (
          <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {selectedImages.map((imgSrc, index) => (
              <div key={index} className="relative group aspect-square rounded-md overflow-hidden shadow-sm">
                <NextImage
                  src={imgSrc}
                  alt={`Selected image ${index + 1}`}
                  fill
                  sizes="(max-width: 640px) 33vw, 20vw"
                  style={{objectFit: "cover"}}
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-1 right-1 h-6 w-6 opacity-70 group-hover:opacity-100 transition-opacity z-10"
                  onClick={() => removeImage(index)}
                  disabled={isPosting}
                  aria-label="Remove image"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
        
        <div className="mt-auto sticky bottom-0 bg-background py-3 border-t">
            <div className="flex items-center justify-between">
                 <Label
                    htmlFor="image-upload"
                    className={`flex items-center gap-2 cursor-pointer text-sm font-medium text-primary hover:text-primary/80 transition-colors p-2 rounded-md hover:bg-accent ${selectedImages.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    tabIndex={selectedImages.length >= 5 ? -1 : 0}
                    onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && selectedImages.length < 5) document.getElementById('image-upload')?.click(); }}
                  >
                    <ImagePlus className="h-6 w-6" />
                    <span className="hidden sm:inline">Add Photos/Videos</span>
                  </Label>
                  <Input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="sr-only"
                    disabled={isPosting || selectedImages.length >= 5}
                  />
                <Button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-md shadow-md text-base py-2 px-6"
                  disabled={isPosting || (!caption.trim() && selectedImages.length === 0)}
                >
                  {isPosting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5" />
                      Post
                    </>
                  )}
                </Button>
            </div>
        </div>
      </form>
    </div>
  );
}
