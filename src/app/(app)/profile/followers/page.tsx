
"use client";

import { ArrowLeft, UserCheck, UserPlus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/app/UserAvatar";
import type { User } from "@/lib/types";
import { useState } from "react";

const mockFollowers: User[] = [
  { id: "u1", username: "janedoe", name: "Jane Doe", avatarUrl: "https://placehold.co/100x100.png?f=1", bio: "Loves nature and hiking." },
  { id: "u2", username: "johnsmith", name: "John Smith", avatarUrl: "https://placehold.co/100x100.png?f=2", bio: "Tech enthusiast and blogger." },
  { id: "u4", username: "daviddraws", name: "David Draws", avatarUrl: "https://placehold.co/100x100.png?f=3", bio: "Artist and illustrator." },
];

// Simulate follow state
type FollowStatus = { [userId: string]: boolean };

export default function UserFollowersPage() {
  const [followStatus, setFollowStatus] = useState<FollowStatus>(() => {
    // Assuming current user is already following some of these for demo
    const initialStatus: FollowStatus = {};
    mockFollowers.slice(0,1).forEach(user => initialStatus[user.id] = true); // Jane is followed
    return initialStatus;
  });

  const toggleFollow = (userId: string) => {
    setFollowStatus(prev => ({ ...prev, [userId]: !prev[userId] }));
    // In a real app, call API to follow/unfollow
  };

  return (
    <div className="container mx-auto max-w-2xl px-0 md:px-4 py-4">
      <div className="flex items-center mb-6 px-4 md:px-0">
        <Button variant="ghost" size="icon" className="mr-2" asChild>
          <Link href="/profile">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Followers</h1>
      </div>
      
      {mockFollowers.length > 0 ? (
        <div className="space-y-3">
          {mockFollowers.map((user) => (
            <div key={user.id} className="flex items-center justify-between p-3 bg-card rounded-lg shadow hover:bg-muted/50 transition-colors mx-2 md:mx-0">
              <Link href={`/profile/${user.username}`} className="flex items-center space-x-3 flex-grow min-w-0">
                <UserAvatar user={user} size="md" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
                </div>
              </Link>
              <Button 
                variant={followStatus[user.id] ? "outline" : "default"} 
                size="sm" 
                onClick={() => toggleFollow(user.id)}
                className="ml-2 flex-shrink-0 w-[100px]"
              >
                {followStatus[user.id] ? <UserCheck className="mr-1.5 h-4 w-4" /> : <UserPlus className="mr-1.5 h-4 w-4" />}
                {followStatus[user.id] ? "Following" : "Follow"}
              </Button>
            </div>
          ))}
        </div>
      ) : (
         <div className="text-center text-muted-foreground py-10">
          <p className="text-lg">You don't have any followers yet.</p>
          <p>Share great content to attract followers!</p>
        </div>
      )}
    </div>
  );
}

    