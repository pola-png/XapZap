
'use client';

import { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ImagePlus, X, Send, Loader2 } from 'lucide-react';
import NextImage from 'next/image'; // Renamed to avoid conflict
import type { Post, User } from '@/lib/types'; // Import User type
import { mockCurrentUser } from '@/lib/types'; // Import mockCurrentUser

export default function UploadPage() {
  const [caption, setCaption] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]); // Store Data URLs
  const [imageFiles, setImageFiles] = useState<File[]>([]); // Store File objects for potential upload
  const [isPosting, setIsPosting] = useState(false);
  const router = useRouter();

  // Simulate fetching current user (replace with actual auth context later)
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
            // Limit total selected images for preview if necessary, e.g., to 5
            if (selectedImages.length + newImagePreviews.length <= 5) {
                 setSelectedImages(prev => [...prev, reader.result as string]);
                 setImageFiles(prev => [...prev, file]);
            } else {
                // Optionally show a message that max images reached
                alert("You can select a maximum of 5 images.");
            }
          };
          reader.readAsDataURL(file);
        }
      });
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

    // Simulate API call / post creation
    await new Promise(resolve => setTimeout(resolve, 1500));

    const newPost: Post = {
      id: `post-${Date.now()}`, // Temporary ID
      author: currentUser,
      caption: caption || null,
      // For simplicity, using the first selected image's Data URL directly.
      // In a real app, you'd upload files and get back URLs.
      imageUrl: selectedImages.length > 0 ? selectedImages[0] : undefined, 
      // If multiple images, you might store an array of URLs or handle differently
      likesCount: 0,
      commentsCount: 0,
      timestamp: new Date().toISOString(),
      isLiked: false,
      dataAiHint: 'user uploaded content', // Generic hint
    };

    // Store in localStorage to be picked up by the home feed
    localStorage.setItem('newlyCreatedPost', JSON.stringify(newPost));

    setIsPosting(false);
    router.push('/'); // Redirect to home feed
  };

  return (
    <div className="container mx-auto max-w-xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-primary">Create New Post</h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label htmlFor="caption" className="mb-2 block text-sm font-medium text-foreground">
            What's on your mind?
          </Label>
          <Textarea
            id="caption"
            placeholder="Write your caption here..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="min-h-[120px] rounded-md shadow-sm focus:ring-primary focus:border-primary"
            disabled={isPosting}
          />
        </div>

        <div>
          <Label
            htmlFor="image-upload"
            className="flex items-center gap-2 cursor-pointer text-sm font-medium text-primary hover:text-primary/80 transition-colors p-3 border-2 border-dashed border-muted-foreground/50 rounded-md hover:border-primary/80 justify-center"
          >
            <ImagePlus className="h-6 w-6" />
            <span>Add Photos/Videos</span>
          </Label>
          <Input
            id="image-upload"
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageChange}
            className="sr-only" // Visually hidden, triggered by label
            disabled={isPosting}
          />
        </div>

        {selectedImages.length > 0 && (
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {selectedImages.map((imgSrc, index) => (
              <div key={index} className="relative group aspect-square rounded-md overflow-hidden shadow-md">
                <NextImage
                  src={imgSrc}
                  alt={`Selected image ${index + 1}`}
                  layout="fill"
                  objectFit="cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-1 right-1 h-6 w-6 opacity-70 group-hover:opacity-100 transition-opacity z-10"
                  onClick={() => removeImage(index)}
                  disabled={isPosting}
                >
                  <X className="h-4 w-4" />
                  <span className="sr-only">Remove image</span>
                </Button>
              </div>
            ))}
          </div>
        )}

        <Button
          type="submit"
          className="w-full flex items-center justify-center gap-2 rounded-md shadow-md text-base py-3"
          disabled={isPosting || (!caption && selectedImages.length === 0)}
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
      </form>
    </div>
  );
}
