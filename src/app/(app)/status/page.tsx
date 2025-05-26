import StoryItem from "@/components/app/StoryItem";
import type { Story } from "@/lib/types";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

// Mock data for stories
const mockStories: Story[] = [
  {
    id: "s1",
    user: { id: "u1", username: "alexgreen", name: "Alex Green", avatarUrl: "https://placehold.co/100x100.png?s=1" },
    type: "image",
    mediaUrl: "https://placehold.co/300x500.png?s=story1",
    createdAt: new Date().toISOString(),
  },
  {
    id: "s2",
    user: { id: "u2", username: "bellacooks", name: "Bella Cuisina", avatarUrl: "https://placehold.co/100x100.png?s=2" },
    type: "image",
    mediaUrl: "https://placehold.co/300x500.png?s=story2",
    createdAt: new Date().toISOString(),
  },
  {
    id: "s3",
    user: { id: "u3", username: "caseybytes", name: "Casey Bytes", avatarUrl: "https://placehold.co/100x100.png?s=3" },
    type: "text",
    text: "Big news coming soon!",
    createdAt: new Date().toISOString(),
  },
  {
    id: "s4",
    user: { id: "u4", username: "daviddraws", name: "David Draws", avatarUrl: "https://placehold.co/100x100.png?s=4" },
    type: "image",
    mediaUrl: "https://placehold.co/300x500.png?s=story3",
    createdAt: new Date().toISOString(),
  },
    {
    id: "s5",
    user: { id: "u5", username: "emilyexplores", name: "Emily Explores", avatarUrl: "https://placehold.co/100x100.png?s=5" },
    type: "image",
    mediaUrl: "https://placehold.co/300x500.png?s=story4",
    createdAt: new Date().toISOString(),
  },
];

export default function StatusPage() {
  // In a real app, viewed status would be managed
  const viewedStoriesIds = ["s3"]; 

  return (
    <div className="container mx-auto max-w-2xl px-0 md:px-4 py-4">
      <h1 className="text-2xl font-bold mb-4 px-4 md:px-0">Status</h1>
      
      {/* Banner Ad Placeholder */}
      <div className="w-full bg-secondary p-3 text-center text-xs text-muted-foreground mb-4 mx-4 md:mx-0 rounded-md">
        Banner Ad Placeholder (AdMob) at top of stories
      </div>

      <ScrollArea className="w-full whitespace-nowrap rounded-md pb-4">
        <div className="flex w-max space-x-4 px-4 md:px-0">
          {/* Placeholder for "Your Story" */}
          <div className="flex flex-col items-center space-y-1 w-20 text-center group">
            <div className="relative">
              <UserAvatar user={{id: "currentUser", name: "You", username: "Your Story", avatarUrl: "https://placehold.co/100x100.png?s=currentUser"}} size="lg" className="h-16 w-16"/>
              <div className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full p-0.5 border-2 border-background">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </div>
            </div>
            <p className="text-xs truncate w-full text-muted-foreground">Your Story</p>
          </div>

          {mockStories.map((story) => (
            <StoryItem key={story.id} story={story} isViewed={viewedStoriesIds.includes(story.id)} />
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {/* Placeholder for viewing a story - typically opens a full-screen modal */}
      <div className="mt-8 p-4 text-center text-muted-foreground">
        <p>Tap a story to view (full-screen story viewer not implemented).</p>
      </div>
    </div>
  );
}
