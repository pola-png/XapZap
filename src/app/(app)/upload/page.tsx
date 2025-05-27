
'use client';

import { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ImagePlus, X, Send, Loader2, ArrowLeft } from 'lucide-react';
import NextImage from 'next/image';
import type { Post, User } from '@/lib/types';
import { mockCurrentUser } from '@/lib/types';
import Link from 'next/link';

export default function UploadPage() {
  const [caption, setCaption] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]); // Store Data URLs
  const [imageFiles, setImageFiles] = useState<File[]>([]); // Store File objects
  const [isPosting, setIsPosting] = useState(false);
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    setCurrentUser(mockCurrentUser);
  }, []);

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
            if (selectedImages.length + newImagePreviews.length <= 5) {
                 setSelectedImages(prev => [...prev, reader.result as string]);
                 setImageFiles(prev => [...prev, file]);
            } else {
                alert("You can select a maximum of 5 images.");
            }
          };
          reader.readAsDataURL(file);
        }
      });
      // Clear the input value to allow selecting the same file again if removed
      event.target.value = '';
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
    setImageFiles(imageFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!caption && selectedImages.length === 0) {
      alert('Please add a caption or an image.');
      return;
    }
    if (!currentUser) {
      alert('User not loaded. Please try again.');
      return;
    }

    setIsPosting(true);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

    const newPost: Post = {
      id: `post-${Date.now()}`,
      author: currentUser,
      caption: caption || null,
      imageUrl: selectedImages.length > 0 ? selectedImages[0] : undefined, 
      likesCount: 0,
      commentsCount: 0,
      timestamp: new Date().toISOString(),
      isLiked: false,
      dataAiHint: 'user uploaded content',
    };

    localStorage.setItem('newlyCreatedPost', JSON.stringify(newPost));
    setIsPosting(false);
    router.push('/'); 
  };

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
            className="min-h-[150px] sm:min-h-[120px] rounded-md shadow-sm focus:ring-primary focus:border-primary border-none focus:ring-0 resize-none text-base"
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
                    className="flex items-center gap-2 cursor-pointer text-sm font-medium text-primary hover:text-primary/80 transition-colors p-2 rounded-md hover:bg-accent"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') document.getElementById('image-upload')?.click(); }}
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
                    disabled={isPosting}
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
