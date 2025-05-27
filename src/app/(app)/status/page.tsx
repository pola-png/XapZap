
'use client';

import { Button } from '@/components/ui/button';
import { Camera, Image as ImageIcon, Plus, Loader2 } from 'lucide-react'; 
import NextImage from 'next/image'; // Renamed to avoid conflict with Lucide's Image
import Link from 'next/link'; 
import { useState, useEffect } from 'react';
import type { User } from '@/lib/types';
import UserAvatar from '@/components/app/UserAvatar'; // Import UserAvatar

interface StatusItem {
  id: string;
  user: User;
  imageUrl: string;
  dataAiHint: string;
  viewed: boolean;
  timestamp: string;
}

// Mock data for stories/statuses
const generateMockStatuses = (): StatusItem[] => [
  { id: 's1', user: { name: 'Alice W.', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' }, imageUrl: 'https://placehold.co/360x640.png', dataAiHint: 'nature forest', viewed: false, timestamp: new Date(Date.now() - 3600 * 1000 * 1).toISOString() },
  { id: 's2', user: { name: 'Bob B.', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'man construction' }, imageUrl: 'https://placehold.co/360x640.png', dataAiHint: 'city night', viewed: true, timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString() },
  { id: 's3', user: { name: 'Charlie C.', username: 'charliec', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'vintage man' }, imageUrl: 'https://placehold.co/360x640.png', dataAiHint: 'coffee shop', viewed: false, timestamp: new Date(Date.now() - 3600 * 1000 * 5).toISOString() },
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

  useEffect(() => {
    setIsLoading(true);
    // Simulate API call
    const timer = setTimeout(() => {
      setStatuses(generateMockStatuses());
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);
  
  const getRelativeTime = (isoTimestamp: string) => {
    const date = new Date(isoTimestamp);
    const now = new Date();
    const diffSeconds = Math.round((now.getTime() - date.getTime()) / 1000);

    if (diffSeconds < 60) return `Just now`;
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };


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
        {/* Current User's Status (Add new) */}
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
              <Link href={`/status/${status.id}`} key={status.id} legacyBehavior>
                <a className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-accent transition-colors cursor-pointer ${status.viewed ? 'opacity-70' : ''}`}>
                  <div className={`relative p-0.5 rounded-full ${!status.viewed ? 'bg-gradient-to-tr from-yellow-400 via-red-500 to-pink-500' : 'bg-muted'}`}>
                    <UserAvatar user={status.user} size="lg" className="border-2 border-background" />
                  </div>
                  <div>
                    <p className="font-medium text-base">{status.user.name}</p>
                    <p className="text-sm text-muted-foreground">{getRelativeTime(status.timestamp)}</p>
                  </div>
                </a>
              </Link>
            ))}
          </>
        )}
        
        {!isLoading && statuses.length === 0 && (
           <div className="text-center py-20 flex flex-col items-center justify-center flex-grow">
             <ImageIcon className="h-16 w-16 text-muted-foreground/50 mb-4" />
             <h3 className="text-lg font-medium">No Status Updates</h3>
             <p className="text-sm text-muted-foreground mt-1">When your friends share statuses, you'll see them here.</p>
           </div>
        )}
      </div>
    </div>
  );
}
