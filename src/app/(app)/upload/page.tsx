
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
import Link from 'next/link';
import { auth, storage, db } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function UploadPage() {
  const [caption, setCaption] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]); // For previews
  const [imageFiles, setImageFiles] = useState<File[]>([]); // For actual upload
  const [isPosting, setIsPosting] = useState(false);
  const router = useRouter();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setIsLoadingAuth(false);
      if (!user && !isLoadingAuth) { 
        toast({
          title: "Authentication Required",
          description: "Please sign in to create a post.",
          variant: "destructive"
        });
        router.push('/auth/sign-in?redirect=/upload');
      }
    });
    return () => unsubscribe();
  }, [router, isLoadingAuth, toast]); 

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      const currentTotalImages = imageFiles.length;
      const allowedNewImages = 5 - currentTotalImages;
      
      const newImagePreviews: string[] = [];
      const newImageFileObjects: File[] = [];

      files.slice(0, allowedNewImages).forEach(file => {
        if (file.type.startsWith('image/')) {
          newImageFileObjects.push(file);
          const reader = new FileReader();
          reader.onloadend = () => {
            newImagePreviews.push(reader.result as string);
            if (newImagePreviews.length === Math.min(files.length, allowedNewImages)) {
              setSelectedImages(prev => [...prev, ...newImagePreviews]);
              setImageFiles(prev => [...prev, ...newImageFileObjects]);
            }
          };
          reader.readAsDataURL(file);
        }
      });

      if (files.length > allowedNewImages && currentTotalImages < 5) {
        toast({
            title: "Image Limit Reached",
            description: `You can select a maximum of 5 images. ${allowedNewImages} more were added.`,
            variant: "default"
        });
      } else if (currentTotalImages >= 5) {
         toast({
            title: "Image Limit Reached",
            description: "You can select a maximum of 5 images.",
            variant: "destructive"
        });
      }
      event.target.value = '';
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!caption.trim() && imageFiles.length === 0) {
      toast({ title: "Empty Post", description: "Please add a caption or an image.", variant: "destructive" });
      return;
    }
    if (!firebaseUser) {
      toast({ title: "Not Authenticated", description: "Please sign in to post.", variant: "destructive" });
      router.push('/auth/sign-in?redirect=/upload');
      return;
    }

    setIsPosting(true);
    let uploadedImageUrl: string | undefined = undefined;

    try {
      if (imageFiles.length > 0) {
        const fileToUpload = imageFiles[0]; // Example: Uploading only the first image
        const imageFileName = `${Date.now()}-${fileToUpload.name}`;
        const imageStoragePath = `posts/${firebaseUser.uid}/${imageFileName}`;
        const imageRef = storageRef(storage, imageStoragePath);
        
        toast({ title: "Uploading image...", description: "Please wait." });
        const uploadTask = uploadBytesResumable(imageRef, fileToUpload);

        await new Promise<void>((resolve, reject) => {
          uploadTask.on('state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              console.log('Upload is ' + progress + '% done');
            },
            (error) => {
              console.error("Image upload failed:", error);
              toast({ title: "Image Upload Failed", description: error.message, variant: "destructive" });
              reject(error);
            },
            async () => {
              uploadedImageUrl = await getDownloadURL(uploadTask.snapshot.ref);
              toast({ title: "Image Uploaded!", description: "Successfully uploaded your image." });
              resolve();
            }
          );
        });
      }

      const postAuthor: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Anonymous User',
          username: firebaseUser.email?.split('@')[0] || 'anonymous',
          avatarUrl: firebaseUser.photoURL || 'https://placehold.co/100x100.png',
          dataAiHint: 'profile picture'
      };

      const postDataToSave = {
        authorId: firebaseUser.uid,
        authorName: postAuthor.name,
        authorUsername: postAuthor.username,
        authorAvatarUrl: postAuthor.avatarUrl,
        caption: caption.trim() || null,
        imageUrl: uploadedImageUrl || null,
        likesCount: 0,
        commentsCount: 0,
        viewsCount: 0,
        timestamp: serverTimestamp(),
        dataAiHint: uploadedImageUrl ? 'user uploaded content' : 'text post',
      };

      await addDoc(collection(db, "posts"), postDataToSave);

      // For optimistic update on home page (can be removed if home page fetches directly)
      const newPostForLocalStorage: Post = {
        id: `local-${Date.now()}`, // Temporary local ID
        author: postAuthor,
        caption: postDataToSave.caption,
        imageUrl: postDataToSave.imageUrl || undefined,
        likesCount: 0,
        commentsCount: 0,
        viewsCount: 0,
        timestamp: new Date().toISOString(), // Client-side timestamp for local version
        isLiked: false,
        dataAiHint: postDataToSave.dataAiHint,
      };
      localStorage.setItem('newlyCreatedPost', JSON.stringify(newPostForLocalStorage));
      
      toast({ title: "Post Created!", description: "Your post has been successfully created." });
      router.push('/'); 
    } catch (error: any) {
      console.error("Post creation failed:", error);
      toast({ title: "Post Creation Failed", description: error.message || "An unexpected error occurred.", variant: "destructive" });
    } finally {
      setIsPosting(false);
      setCaption('');
      setSelectedImages([]);
      setImageFiles([]);
    }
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
             {imageFiles.length > 0 && imageFiles.length < 5 && selectedImages.length === imageFiles.length && (
                <Label
                    htmlFor="image-upload-more"
                    className={`flex items-center justify-center aspect-square gap-2 cursor-pointer text-sm font-medium text-primary hover:text-primary/80 transition-colors p-2 rounded-md border-2 border-dashed border-primary/50 hover:bg-accent ${imageFiles.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    tabIndex={imageFiles.length >= 5 ? -1 : 0}
                    onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && imageFiles.length < 5) document.getElementById('image-upload-more')?.click(); }}
                  >
                    <ImagePlus className="h-8 w-8" />
                     <span className="sr-only">Add more photos</span>
                  </Label>
            )}
          </div>
        )}
        
        <div className="mt-auto sticky bottom-0 bg-background py-3 border-t">
            <div className="flex items-center justify-between">
                 <Label
                    htmlFor="image-upload"
                    className={`flex items-center gap-2 cursor-pointer text-sm font-medium text-primary hover:text-primary/80 transition-colors p-2 rounded-md hover:bg-accent ${imageFiles.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    tabIndex={imageFiles.length >= 5 ? -1 : 0}
                    onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && imageFiles.length < 5) document.getElementById('image-upload')?.click(); }}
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
                    disabled={isPosting || imageFiles.length >= 5}
                  />
                   {imageFiles.length > 0 && imageFiles.length < 5 && (
                     <Input id="image-upload-more" type="file" accept="image/*" multiple onChange={handleImageChange} className="sr-only" disabled={isPosting || imageFiles.length >= 5} />
                   )}
                <Button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-md shadow-md text-base py-2 px-6"
                  disabled={isPosting || (!caption.trim() && imageFiles.length === 0)}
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
