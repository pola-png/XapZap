
'use client';

import { Button } from '@/components/ui/button';
import { Camera, Image as ImageIconLucide, Plus, Loader2, X } from 'lucide-react'; 
import NextImage from 'next/image';
import Link from 'next/link'; 
import { useState, useEffect } from 'react';
import type { User, Story as StatusItem } from '@/lib/types'; // Use Story type for status
import UserAvatar from '@/components/app/UserAvatar';
import { cn } from '@/lib/utils';

// Mock data for stories/statuses
const generateMockStatuses = (): StatusItem[] => [
  { id: 's1', user: { name: 'Alice W.', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' }, imageUrl: 'https://placehold.co/1080x1920.png', dataAiHint: 'nature forest', viewed: false, timestamp: new Date(Date.now() - 3600 * 1000 * 1).toISOString() },
  { id: 's2', user: { name: 'Bob B.', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'man construction' }, imageUrl: 'https://placehold.co/1080x1920.png', dataAiHint: 'city night', viewed: true, timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString() },
  { id: 's3', user: { name: 'Charlie C.', username: 'charliec', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'vintage man' }, imageUrl: 'https://placehold.co/1080x1920.png', dataAiHint: 'coffee shop', viewed: false, timestamp: new Date(Date.now() - 3600 * 1000 * 5).toISOString() },
];

const mockCurrentUser: User = {
  id: 'user-current',
  name: 'You',
  avatarUrl: 'https://placehold.co/100x100.png',
  dataAiHint: 'profile current user',
  username: 'currentuser',
};

export default function StatusPage() {
  const [statuses, setStatuses] = useState<StatusItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<StatusItem | null>(null);
  const [storyProgress, setStoryProgress] = useState(0);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setStatuses(generateMockStatuses());
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let progressInterval: NodeJS.Timeout;
    if (selectedStatus) {
      setStoryProgress(0); // Reset progress
      const duration = 5000; // 5 seconds per story
      progressInterval = setInterval(() => {
        setStoryProgress(prev => {
          const newProgress = prev + (100 / (duration / 100)); // increment percentage
          if (newProgress >= 100) {
            clearInterval(progressInterval);
            // Optionally auto-advance to next story or close
            // For now, just stops at 100%
            return 100;
          }
          return newProgress;
        });
      }, 100);
    }
    return () => clearInterval(progressInterval);
  }, [selectedStatus]);
  
  const getRelativeTime = (isoTimestamp: string) => {
    const date = new Date(isoTimestamp);
    const now = new Date();
    const diffSeconds = Math.round((now.getTime() - date.getTime()) / 1000);

    if (diffSeconds < 60) return `Just now`;
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const handleStatusClick = (status: StatusItem) => {
    setSelectedStatus(status);
    // Mark as viewed (locally)
    setStatuses(prev => prev.map(s => s.id === status.id ? {...s, viewed: true} : s));
  };

  const closeStoryView = () => {
    setSelectedStatus(null);
    setStoryProgress(0);
  };

  if (selectedStatus) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-0">
        <div className="absolute top-2 left-0 right-0 px-2 z-20">
            <div className="h-1 bg-white/30 w-full rounded-full overflow-hidden">
                <div 
                    className="h-1 bg-white transition-all duration-100 ease-linear" 
                    style={{ width: `${storyProgress}%` }}
                ></div>
            </div>
             <div className="mt-2 p-2 bg-gray-700/50 rounded text-white text-center text-xs">
                Banner Ad Placeholder
            </div>
        </div>

        <div className="absolute top-3 right-3 z-30">
          <Button variant="ghost" size="icon" onClick={closeStoryView} className="text-white hover:bg-white/20 h-10 w-10">
            <X size={28} />
            <span className="sr-only">Close story</span>
          </Button>
        </div>
        
        <div className="absolute top-12 left-2 z-20 flex items-center space-x-2">
             <UserAvatar user={selectedStatus.user} size="sm" className="border-2 border-white/50"/>
             <span className="text-white text-sm font-medium">{selectedStatus.user.name}</span>
        </div>

        <NextImage
          src={selectedStatus.imageUrl}
          alt={`Story by ${selectedStatus.user.name}`}
          fill
          style={{objectFit: "contain"}}
          data-ai-hint={selectedStatus.dataAiHint || 'story content'}
          priority
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-md px-0 py-0 h-screen flex flex-col">
      <header className="flex items-center justify-between p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <h1 className="text-xl font-semibold">Status Updates</h1>
        <Button variant="ghost" size="icon" className="text-primary">
          <Camera className="h-5 w-5" />
          <span className="sr-only">Add Status</span>
        </Button>
      </header>

      <div className="p-4 space-y-4 flex-grow overflow-y-auto">
        <Link href="/status/create" legacyBehavior>
          <a className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer shadow-sm">
            <div className="relative">
              <UserAvatar user={mockCurrentUser} size="lg" />
              <div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground rounded-full p-1 border-2 border-background">
                <Plus size={14} strokeWidth={3}/>
              </div>
            </div>
            <div>
              <p className="font-medium text-base">My Status</p>
              <p className="text-sm text-muted-foreground">Tap to add status update</p>
            </div>
          </a>
        </Link>
        
        {isLoading && (
            <div className="text-center py-10 flex flex-col items-center justify-center">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">Loading statuses...</p>
            </div>
        )}

        {!isLoading && statuses.length > 0 && (
          <>
            <h2 className="text-sm font-semibold text-muted-foreground px-1 pt-2">Recent updates</h2>
            {statuses.map(status => (
              <div 
                key={status.id} 
                onClick={() => handleStatusClick(status)}
                className={cn(
                    "flex items-center space-x-3 p-3 rounded-lg hover:bg-accent transition-colors cursor-pointer",
                    status.viewed ? 'opacity-70' : ''
                )}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleStatusClick(status);}}
              >
                <div className={cn(
                    "relative p-0.5 rounded-full", 
                    !status.viewed ? 'bg-gradient-to-tr from-yellow-400 via-red-500 to-pink-500' : 'bg-muted'
                )}>
                  <UserAvatar user={status.user} size="lg" className="border-2 border-background" />
                </div>
                <div>
                  <p className="font-medium text-base">{status.user.name}</p>
                  <p className="text-sm text-muted-foreground">{getRelativeTime(status.timestamp)}</p>
                </div>
              </div>
            ))}
          </>
        )}
        
        {!isLoading && statuses.length === 0 && (
           <div className="text-center py-20 flex flex-col items-center justify-center flex-grow">
             <ImageIconLucide className="h-16 w-16 text-muted-foreground/50 mb-4" />
             <h3 className="text-lg font-medium">No Status Updates</h3>
             <p className="text-sm text-muted-foreground mt-1">When your friends share statuses, you'll see them here.</p>
           </div>
        )}
      </div>
    </div>
  );
}
