"use client";

import UserAvatar from "@/components/app/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ChatListItem } from "@/lib/types";
import { Search } from "lucide-react";
import Link from "next/link";

// Mock data for chat list items
const mockDirectChats: ChatListItem[] = [
  {
    id: "chat1",
    participants: [
      { id: "u1", username: "janedoe", name: "Jane Doe", avatarUrl: "https://placehold.co/100x100.png?c=1" },
      { id: "currentUser", username: "me", name: "Me" }
    ],
    lastMessage: { id: "msg1", sender: { id: "u1", username: "janedoe", name: "Jane Doe" }, receiver: {id: "currentUser", username: "me", name: "Me"}, text: "Hey, how are you?", timestamp: new Date(Date.now() - 3600 * 1000).toISOString() },
    unreadCount: 2,
  },
  {
    id: "chat2",
    participants: [
      { id: "u2", username: "johnsmith", name: "John Smith", avatarUrl: "https://placehold.co/100x100.png?c=2" },
      { id: "currentUser", username: "me", name: "Me" }
    ],
    lastMessage: { id: "msg2", sender: {id: "currentUser", username: "me", name: "Me"}, receiver: { id: "u2", username: "johnsmith", name: "John Smith" }, text: "Meeting at 5?", timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString() },
    unreadCount: 0,
  },
];

const mockRequestChats: ChatListItem[] = [
  {
    id: "chat3",
    participants: [
      { id: "u3", username: "newfriend", name: "New Friend", avatarUrl: "https://placehold.co/100x100.png?c=3" },
      { id: "currentUser", username: "me", name: "Me" }
    ],
    lastMessage: { id: "msg3", sender: { id: "u3", username: "newfriend", name: "New Friend" }, receiver: {id: "currentUser", username: "me", name: "Me"}, text: "Hi! We met at the conference.", timestamp: new Date(Date.now() - 3600 * 1000 * 24).toISOString() },
    unreadCount: 1,
  },
];

function ChatItem({ chat }: { chat: ChatListItem }) {
  const otherUser = chat.participants.find(p => p.id !== "currentUser"); // Simple way to get other user
  const timeAgo = new Date(chat.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <Link href={`/chat/${chat.id}`} className="block hover:bg-muted/50 rounded-lg">
      <div className="flex items-center space-x-3 p-3">
        <UserAvatar user={otherUser} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center">
            <p className="font-semibold text-sm truncate">{otherUser?.name}</p>
            <p className="text-xs text-muted-foreground">{timeAgo}</p>
          </div>
          <div className="flex justify-between items-center mt-1">
            <p className="text-xs text-muted-foreground truncate pr-2">{chat.lastMessage.text}</p>
            {chat.unreadCount > 0 && (
              <Badge variant="default" className="h-5 px-1.5 text-xs bg-primary text-primary-foreground">
                {chat.unreadCount}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function ChatPage() {
  return (
    <div className="container mx-auto max-w-2xl px-0 md:px-4 py-4 h-full flex flex-col">
      <div className="px-4 md:px-0">
        <h1 className="text-2xl font-bold mb-4">Chats</h1>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder="Search chats..." className="pl-10" />
        </div>
      </div>
      
      <Tabs defaultValue="direct" className="w-full flex flex-col flex-grow">
        <TabsList className="grid w-full grid-cols-2 mb-1 mx-4 md:mx-0">
          <TabsTrigger value="direct">Direct</TabsTrigger>
          <TabsTrigger value="requests">Requests</TabsTrigger>
        </TabsList>
        <TabsContent value="direct" className="flex-grow overflow-y-auto px-1 md:px-0">
          <div className="space-y-1">
            {mockDirectChats.map((chat) => (
              <ChatItem key={chat.id} chat={chat} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="requests" className="flex-grow overflow-y-auto px-1 md:px-0">
          <div className="space-y-1">
            {mockRequestChats.map((chat) => (
              <ChatItem key={chat.id} chat={chat} />
            ))}
             {mockRequestChats.length === 0 && (
              <p className="text-center text-muted-foreground p-8">No chat requests.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
