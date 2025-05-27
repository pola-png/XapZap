
"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, type FormEvent, type ChangeEvent } from "react";
import { ImagePlus, Send, X } from "lucide-react";
import NextImage from "next/image"; // Renamed to avoid conflict with global Image

export default function UploadPage() {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      event.target.value = ""; // Reset file input
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageFile(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text && !imageFile) return; // Prevent submission if both are empty

    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Submitting post:", { text, imageName: imageFile?.name, imageSize: imageFile?.size });
    // Reset form
    setText("");
    setImageFile(null);
    setImagePreview(null);
    setIsSubmitting(false);
    // Show toast notification for success (assuming useToast hook is available and configured)
    // Example: toast({ title: "Post Created!", description: "Your post has been successfully uploaded." });
  };

  return (
    <div className="container mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold text-center text-primary mb-6">Create New Post</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label htmlFor="postText" className="sr-only">What's on your mind?</Label>
          <Textarea
            id="postText"
            placeholder="What's on your mind? Share your thoughts, news, or updates..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[120px] text-base w-full rounded-md shadow-sm focus:ring-primary focus:border-primary"
            maxLength={1000}
          />
          <p className="text-xs text-muted-foreground mt-1 text-right">{text.length} / 1000</p>
        </div>

        {imagePreview && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden border shadow-sm">
            <NextImage src={imagePreview} alt="Selected image preview" layout="fill" objectFit="contain" data-ai-hint="user uploaded content" />
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-8 w-8 rounded-full shadow-md"
              onClick={removeImage}
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div>
          <Label
            htmlFor="postImage"
            className="inline-flex items-center space-x-2 cursor-pointer text-primary hover:text-primary/80 transition-colors py-2 px-3 rounded-md hover:bg-primary/10 border border-dashed border-primary/50"
          >
            <ImagePlus className="h-5 w-5" />
            <span>{imagePreview ? "Change Image" : "Add Image"}</span>
          </Label>
          <Input id="postImage" type="file" className="hidden" accept="image/png, image/jpeg, image/gif" onChange={handleImageChange} />
          <p className="text-xs text-muted-foreground mt-1 ml-1">PNG, JPG, GIF up to 10MB.</p>
        </div>

        <Button 
          type="submit" 
          className="w-full text-lg py-3 rounded-md shadow-md flex items-center justify-center space-x-2" 
          disabled={isSubmitting || (!text.trim() && !imageFile)}
        >
          {isSubmitting ? (
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <Send className="h-5 w-5" />
          )}
          <span>{isSubmitting ? "Posting..." : "Post"}</span>
        </Button>
      </form>
    </div>
  );
}
