"use client";

import type { Story } from '@/lib/types';
import UserAvatar from '@/components/app/UserAvatar';
import { cn } from '@/lib/utils';

interface StoryItemProps {
  story: Story;
  isViewed?: boolean;
}

export default function StoryItem({ story, isViewed = false }: StoryItemProps) {
  return (
    <button className="flex flex-col items-center space-y-1 w-20 text-center group">
      <div
        className={cn(
          'rounded-full p-0.5 bg-gradient-to-tr transition-all',
          isViewed ? 'from-muted to-muted' : 'from-accent via-primary to-pink-500 group-hover:opacity-80'
        )}
      >
        <div className="bg-background p-0.5 rounded-full">
         <UserAvatar user={story.user} size="lg" className="h-16 w-16"/>
        </div>
      </div>
      <p className={cn(
        "text-xs truncate w-full",
        isViewed ? 'text-muted-foreground' : 'text-foreground font-medium'
        )}
      >
        {story.user.username}
      </p>
    </button>
  );
}
