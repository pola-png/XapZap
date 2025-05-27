
'use client';

import type { User } from '@/lib/types';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Users } from 'lucide-react'; // Users icon for empty state

const generateMockFollowers = (count: number): User[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `follower-${i + 1}`,
    name: `Follower User ${i + 1}`,
    username: `follower_user_${i + 1}`,
    avatarUrl: `https://placehold.co/100x100.png`,
    dataAiHint: `person ${i % 2 === 0 ? 'man' : 'woman'}`,
    isFollowing: Math.random() > 0.5, 
  }));
};

export default function UserFollowersPage() {
  const [followers, setFollowers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
        setFollowers(generateMockFollowers(25)); 
        setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const toggleFollow = (userId: string) => {
    setFollowers(prevFollowers =>
      prevFollowers.map(user =>
        user.id === userId ? { ...user, isFollowing: !user.isFollowing } : user
      )
    );
  };

  if (isLoading) {
    return (
         <div className="pt-4 animate-pulse">
            <ul className="divide-y divide-border">
                {Array.from({length: 5}).map((_, i) => (
                    <li key={`skel-follower-${i}`} className="flex items-center justify-between p-3 sm:p-4">
                        <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 rounded-full bg-muted"></div>
                            <div className="space-y-1.5">
                                <div className="h-4 w-24 rounded bg-muted"></div>
                                <div className="h-3 w-16 rounded bg-muted"></div>
                            </div>
                        </div>
                        <div className="h-8 w-20 rounded-md bg-muted"></div>
                    </li>
                ))}
            </ul>
        </div>
    );
  }

  if (followers.length === 0) {
    return (
        <div className="py-20 text-center text-muted-foreground flex flex-col items-center justify-center h-[calc(100vh-350px)]">
             <Users className="h-12 w-12 mb-4 text-muted-foreground/70" />
            <h3 className="text-lg font-medium">No Followers Yet</h3>
            <p className="text-sm">This user doesn't have any followers.</p>
        </div>
    );
  }

  return (
    <div className="pt-0 sm:pt-1"> {/* No top padding on mobile if tabs are edge-to-edge */}
      <ScrollArea className="h-[calc(100vh-230px)] sm:h-[calc(100vh-260px)]"> {/* Adjust height considering navs and tabs */}
        <ul className="divide-y divide-border">
          {followers.map((user) => (
            <li key={user.id} className="flex items-center justify-between p-3 sm:p-4">
              <Link href={`/profile/${user.username}`} legacyBehavior>
                <a className="flex items-center space-x-3 group">
                  <UserAvatar user={user} size="md" />
                  <div>
                    <p className="font-medium text-sm group-hover:underline">{user.name}</p>
                    <p className="text-xs text-muted-foreground">@{user.username}</p>
                  </div>
                </a>
              </Link>
              <Button
                variant={user.isFollowing ? 'secondary' : 'default'}
                size="sm"
                onClick={() => toggleFollow(user.id)}
                className="min-w-[90px] rounded-full text-xs h-7 px-4"
              >
                {user.isFollowing ? 'Following' : 'Follow'}
              </Button>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
