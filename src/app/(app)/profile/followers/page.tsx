
'use client';

import type { User } from '@/lib/types';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';

const generateMockFollowers = (count: number): User[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `follower-${i + 1}`,
    name: `Follower User ${i + 1}`,
    username: `follower${i + 1}`,
    avatarUrl: `https://placehold.co/100x100.png?text=F${i+1}`,
    isFollowing: Math.random() > 0.5, // Randomly set if current user is following this follower back
  }));
};

export default function UserFollowersPage() {
  const [followers, setFollowers] = useState<User[]>([]);

  useEffect(() => {
    // Simulate fetching followers
    setFollowers(generateMockFollowers(25)); // Generate 25 mock followers
  }, []);

  const toggleFollow = (userId: string) => {
    setFollowers(prevFollowers =>
      prevFollowers.map(user =>
        user.id === userId ? { ...user, isFollowing: !user.isFollowing } : user
      )
    );
  };

  if (followers.length === 0) {
    return <div className="py-10 text-center text-muted-foreground">No followers yet.</div>;
  }

  return (
    <div className="pt-4">
      <ScrollArea className="h-[calc(100vh-200px)]"> {/* Adjust height as needed */}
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
                className="min-w-[90px]"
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
