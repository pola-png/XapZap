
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
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray = Array.from(event.target.files);
      
      const promises = filesArray.map(file => {
        return new Promise<{ preview: string, file: File }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({ preview: reader.result as string, file });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      Promise.all(promises).then(results => {
        const newFilesToAdd = results.map(r => r.file);
        const newPreviewsToAdd = results.map(r => r.preview);
        setImageFiles(prev => [...prev, ...newFilesToAdd]);
        setImagePreviews(prev => [...prev, ...newPreviewsToAdd]);
      }).catch(error => {
          console.error("Error reading files:", error);
          // TODO: Add user-facing error message (e.g., toast)
      });

      event.target.value = ""; // Reset file input to allow re-selecting the same file(s) if needed
    }
  };

  const removeImage = (indexToRemove: number) => {
    setImagePreviews(prev => prev.filter((_, index) => index !== indexToRemove));
    setImageFiles(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim() && imageFiles.length === 0) return; 

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Submitting post:", { text, imageCount: imageFiles.length, imageNames: imageFiles.map(f => f.name) });
    
    setText("");
    setImageFiles([]);
    setImagePreviews([]);
    setIsSubmitting(false);
    // Example: toast({ title: "Post Created!", description: "Your post has been successfully uploaded." });
  };

  return (
    <div className="container mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold text-center text-primary mb-6">Create New Post</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div> {/* Container for Textarea and Previews */}
          <Label htmlFor="postText" className="sr-only">What's on your mind?</Label>
          <Textarea
            id="postText"
            placeholder="What's on your mind? Share your thoughts, news, or updates..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[120px] text-base w-full rounded-md shadow-sm focus:ring-primary focus:border-primary"
            // No maxLength, no character counter
          />

          {imagePreviews.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2"> {/* Minimal space before previews, gap between previews */}
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative w-24 h-24 rounded-md overflow-hidden border shadow-sm data-ai-hint='user uploaded content'">
                  <NextImage src={preview} alt={`Selected image preview ${index + 1}`} layout="fill" objectFit="cover" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6 p-0 rounded-full shadow-md" // Smaller remove button
                    onClick={() => removeImage(index)}
                    aria-label={`Remove image ${index + 1}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <Label
            htmlFor="postImage"
            className="inline-flex items-center space-x-2 cursor-pointer text-primary hover:text-primary/80 transition-colors py-2 px-3 rounded-md hover:bg-primary/10 border border-dashed border-primary/50"
          >
            <ImagePlus className="h-5 w-5" />
            <span>{imagePreviews.length > 0 ? "Add More Images" : "Add Images"}</span>
          </Label>
          <Input 
            id="postImage" 
            type="file" 
            className="hidden" 
            accept="image/png, image/jpeg, image/gif" 
            onChange={handleImageChange} 
            multiple // Allow multiple file selection
          />
          {/* Text hint removed */}
        </div>

        <Button 
          type="submit" 
          className="w-full text-lg py-3 rounded-md shadow-md flex items-center justify-center space-x-2" 
          disabled={isSubmitting || (!text.trim() && imageFiles.length === 0)}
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
