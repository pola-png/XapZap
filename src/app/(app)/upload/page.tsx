"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, type FormEvent } from "react";
import { ImagePlus, Send } from "lucide-react";
import Image from "next/image";

export default function UploadPage() {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Submitting post:", { text, imageFile });
    // Reset form
    setText("");
    setImageFile(null);
    setImagePreview(null);
    setIsSubmitting(false);
    // Show toast notification for success
  };

  return (
    <div className="container mx-auto max-w-xl px-4 py-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center text-primary">Create New Post</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="postText" className="text-base">What's on your mind?</Label>
              <Textarea
                id="postText"
                placeholder="Share your thoughts, news, or updates..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="mt-2 min-h-[120px] text-base"
                maxLength={1000} // Example limit
              />
              <p className="text-xs text-muted-foreground mt-1 text-right">{text.length} / 1000</p>
            </div>

            <div>
              <Label htmlFor="postImage" className="text-base">Add an image</Label>
              <div className="mt-2 flex items-center justify-center w-full">
                <label
                  htmlFor="postImage"
                  className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted transition-colors"
                >
                  {imagePreview ? (
                    <div className="relative w-full h-full">
                      <Image src={imagePreview} alt="Preview" layout="fill" objectFit="contain" className="rounded-lg" />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <ImagePlus className="w-10 h-10 mb-3 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB</p>
                    </div>
                  )}
                  <Input id="postImage" type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              </div>
              {imagePreview && (
                <Button variant="outline" size="sm" className="mt-2" onClick={() => { setImagePreview(null); setImageFile(null); }}>
                  Remove Image
                </Button>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full text-lg py-6" disabled={isSubmitting || (!text && !imageFile)}>
              {isSubmitting ? (
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <Send className="mr-2 h-5 w-5" />
              )}
              {isSubmitting ? "Posting..." : "Post"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
