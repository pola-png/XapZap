
"use client";

import { ArrowLeft, UserX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/app/UserAvatar";
import type { User } from "@/lib/types";
import { useState } from "react";

const mockFollowingList: User[] = [
  { id: "u3", username: "caseybytes", name: "Casey Bytes", avatarUrl: "https://placehold.co/100x100.png?fw=1", bio: "Coding the future." },
  { id: "u5", username: "emilyexplores", name: "Emily Explores", avatarUrl: "https://placehold.co/100x100.png?fw=2", bio: "Travel and adventure." },
];

export default function UserFollowingPage() {
  const [followingList, setFollowingList] = useState<User[]>(mockFollowingList);

  const handleUnfollow = (userIdToUnfollow: string) => {
    setFollowingList(prevList => prevList.filter(user => user.id !== userIdToUnfollow));
    // In a real app, call API to unfollow user
    console.log(`Unfollowed user: ${userIdToUnfollow}`);
  };

  return (
    <div className="container mx-auto max-w-2xl px-0 md:px-4 py-4">
      <div className="flex items-center mb-6 px-4 md:px-0">
        <Button variant="ghost" size="icon" className="mr-2" asChild>
          <Link href="/profile">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Following</h1>
      </div>
      
      {followingList.length > 0 ? (
        <div className="space-y-3">
          {followingList.map((user) => (
            <div key={user.id} className="flex items-center justify-between p-3 bg-card rounded-lg shadow hover:bg-muted/50 transition-colors mx-2 md:mx-0">
              <Link href={`/profile/${user.username}`} className="flex items-center space-x-3 flex-grow min-w-0">
                <UserAvatar user={user} size="md" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
                </div>
              </Link>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleUnfollow(user.id)}
                className="ml-2 flex-shrink-0 w-[100px]"
              >
                <UserX className="mr-1.5 h-4 w-4" />
                Unfollow
              </Button>
            </div>
          ))}
        </div>
      ) : (
         <div className="text-center text-muted-foreground py-10">
          <p className="text-lg">You are not following anyone yet.</p>
          <p>Explore and find interesting people to follow!</p>
        </div>
      )}
    </div>
  );
}

    