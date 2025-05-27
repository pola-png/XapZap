
'use client';

import type { User } from '@/lib/types';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';

const generateMockFollowing = (count: number): User[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `following-${i + 1}`,
    name: `Following User ${i + 1}`,
    username: `following${i + 1}`,
    avatarUrl: `https://placehold.co/100x100.png?text=Flw${i+1}`,
    isFollowing: true, // By definition, the current user is following them
  }));
};

export default function UserFollowingPage() {
  const [following, setFollowing] = useState<User[]>([]);

  useEffect(() => {
    // Simulate fetching users followed by current user
    setFollowing(generateMockFollowing(15)); // Generate 15 mock following users
  }, []);

  const toggleFollow = (userId: string) => {
    // In a real app, this would remove the user from the following list
    // Here, we'll just toggle the button state for demonstration
    setFollowing(prevFollowing =>
      prevFollowing.map(user =>
        user.id === userId ? { ...user, isFollowing: !user.isFollowing } : user
      )
    );
    // To actually remove:
    // setFollowing(prevFollowing => prevFollowing.filter(user => user.id !== userId));
  };

  if (following.length === 0) {
    return <div className="py-10 text-center text-muted-foreground">Not following anyone yet.</div>;
  }
  
  return (
    <div className="pt-4">
      <ScrollArea className="h-[calc(100vh-200px)]"> {/* Adjust height as needed */}
        <ul className="divide-y divide-border">
          {following.map((user) => (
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
