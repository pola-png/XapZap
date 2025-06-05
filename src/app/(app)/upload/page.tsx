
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
        if (imageFiles.length > 1) {
          toast({
            title: "Multiple Images Selected",
            description: "Only the first image will be uploaded for this post. Multi-image support is coming soon!",
            duration: 7000, // Give a bit more time to read
          });
        }

        const fileToUpload = imageFiles[0]; 
        const imageFileName = `${Date.now()}-${fileToUpload.name}`;
        const imageStoragePath = `posts/${firebaseUser.uid}/${imageFileName}`;
        const imageRef = storageRef(storage, imageStoragePath);
        
        toast({ title: "Uploading image...", description: "Please wait. This may take a moment." });
        const uploadTask = uploadBytesResumable(imageRef, fileToUpload);

        // Wrap upload in its own try-catch to handle its errors specifically
        try {
          await new Promise<void>((resolve, reject) => {
            uploadTask.on('state_changed',
              (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                console.log('Upload is ' + progress + '% done');
                // Future enhancement: Update a progress bar UI element here
              },
              (error) => { // Firebase Storage upload error
                console.error("Firebase Storage Upload Error:", error);
                let errorMessage = "Image could not be uploaded. Please try again.";
                switch (error.code) {
                  case 'storage/unauthorized':
                    errorMessage = "You don't have permission to upload images.";
                    break;
                  case 'storage/canceled':
                    errorMessage = "Image upload was canceled.";
                    break;
                  case 'storage/unknown':
                    errorMessage = "An unknown error occurred during image upload. Please check your network and try again.";
                    break;
                }
                toast({ title: "Image Upload Failed", description: errorMessage, variant: "destructive" });
                reject(error); // Reject the promise
              },
              async () => { // Upload successful
                uploadedImageUrl = await getDownloadURL(uploadTask.snapshot.ref);
                toast({ title: "Image Uploaded!", description: "Your image has been successfully uploaded." });
                resolve();
              }
            );
          });
        } catch (imageUploadError) {
          // This catch is for the promise rejection from image upload
          console.error("Image upload process failed:", imageUploadError);
          // The specific error toast is already shown in uploadTask's error handler.
          // We just need to stop the posting process.
          setIsPosting(false);
          return; // Exit handleSubmit if image upload failed
        }
      }

      // If we reach here, image upload was successful OR no image was selected for upload.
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
        imageUrl: uploadedImageUrl || null, // Will be null if no image or if upload failed and we returned
        likesCount: 0,
        commentsCount: 0,
        viewsCount: 0,
        timestamp: serverTimestamp(),
        dataAiHint: uploadedImageUrl ? 'user uploaded content' : 'text post',
      };

      await addDoc(collection(db, "posts"), postDataToSave);

      const newPostForLocalStorage: Post = {
        id: `local-${Date.now()}`, 
        author: postAuthor,
        caption: postDataToSave.caption,
        imageUrl: postDataToSave.imageUrl || undefined,
        likesCount: 0,
        commentsCount: 0,
        viewsCount: 0,
        timestamp: new Date().toISOString(),
        isLiked: false,
        dataAiHint: postDataToSave.dataAiHint,
      };
      localStorage.setItem('newlyCreatedPost', JSON.stringify(newPostForLocalStorage));
      
      toast({ title: "Post Created!", description: "Your post has been successfully created." });
      router.push('/'); 
    } catch (error: any) {
      // This catch is for errors during Firestore 'addDoc' or other unexpected errors
      // NOT for image upload errors if the specific catch for it was hit and returned.
      console.error("Post creation process failed (e.g., Firestore error):", error);
      toast({ title: "Post Creation Failed", description: error.message || "Could not save your post to the database.", variant: "destructive" });
    } finally {
      // This will run even if we returned early from the image upload catch block,
      // so ensure setIsPosting(false) was called there too.
      setIsPosting(false);
      // Only clear form if post creation was fully successful or if image upload failed (and we returned)
      // If Firestore save fails, user might want to retry without re-typing caption.
      // For now, let's clear it, assuming router.push('/') indicates full success.
      // If image upload fails, form won't clear here because we'd have returned.
      if (uploadedImageUrl || imageFiles.length === 0) { // Clears if image uploaded or no image involved
          setCaption('');
          setSelectedImages([]);
          setImageFiles([]);
      }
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

    