
'use client';

import type { Chat, User } from '@/lib/types';
import UserAvatar from '@/components/app/UserAvatar';
import Link from 'next/link';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search, MessageSquarePlus, Users } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';

const mockUser1: User = { id: 'user1', name: 'Alice Wonderland', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman smiling' };
const mockUser2: User = { id: 'user2', name: 'Bob The Builder', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'man construction' };
const mockUser3: User = { id: 'user3', name: 'Charlie Chaplin', username: 'charliec', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'vintage man' };
const mockUser4: User = { id: 'user4', name: 'Diana Prince', username: 'dianap', avatarUrl: 'https://placehold.co/100x100.png', dataAiHint: 'woman hero' };

const mockChats: Chat[] = [
  {
    id: 'chat1',
    partner: mockUser1,
    lastMessage: "Hey, how are you doing? Let's catch up soon!",
    lastMessageTimestamp: new Date(Date.now() - 3600 * 1000 * 1).toISOString(), // 1 hour ago
    unreadCount: 2,
  },
  {
    id: 'chat2',
    partner: mockUser2,
    lastMessage: "Sounds good! I'm free tomorrow afternoon.",
    lastMessageTimestamp: new Date(Date.now() - 3600 * 1000 * 5).toISOString(), // 5 hours ago
  },
  {
    id: 'chat3',
    partner: mockUser3,
    lastMessage: "Did you see the new designs I sent over?",
    lastMessageTimestamp: new Date(Date.now() - 3600 * 1000 * 24).toISOString(), // 1 day ago
    unreadCount: 0,
  },
  {
    id: 'chat4',
    partner: mockUser4,
    lastMessage: "Happy Birthday! 🎉 Hope you have a great day!",
    lastMessageTimestamp: new Date(Date.now() - 3600 * 1000 * 48).toISOString(), // 2 days ago
  },
];

export default function ChatListPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [clientChats, setClientChats] = useState<Chat[]>([]);
  const [formattedTimestamps, setFormattedTimestamps] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    setIsLoading(true);
    // Simulate client-side fetching or initialization
    const timer = setTimeout(() => {
        setClientChats(mockChats);
        setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);
  
  const filteredChats = useMemo(() => {
    if (!searchTerm) return clientChats;
    return clientChats.filter(chat =>
      chat.partner.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.partner.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, clientChats]);

  useEffect(() => {
    const newTimestamps: Record<string, string> = {};
    clientChats.forEach(chat => {
      const date = new Date(chat.lastMessageTimestamp);
      const now = new Date();
      const diffSeconds = Math.round((now.getTime() - date.getTime()) / 1000);

      if (diffSeconds < 60) newTimestamps[chat.id] = `${diffSeconds}s`;
      else if (diffSeconds < 3600) newTimestamps[chat.id] = `${Math.floor(diffSeconds / 60)}m`;
      else if (diffSeconds < 86400) newTimestamps[chat.id] = `${Math.floor(diffSeconds / 3600)}h`;
      else if (diffSeconds < 86400 * 7) newTimestamps[chat.id] = `${Math.floor(diffSeconds / 86400)}d`;
      else newTimestamps[chat.id] = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    });
    setFormattedTimestamps(newTimestamps);
  }, [clientChats]);

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen">
        <header className="p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">Chats</h1>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <MessageSquarePlus className="h-5 w-5" />
              <span className="sr-only">New Chat</span>
            </Button>
          </div>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search chats..."
              className="pl-10 h-10 bg-muted"
              value={searchTerm} // Added value prop
              disabled
            />
          </div>
        </header>
        <ScrollArea className="flex-grow">
            <div className="divide-y divide-border animate-pulse">
                {[1,2,3,4,5].map(i => (
                    <div key={i} className="flex items-center space-x-3 p-4">
                        <div className="h-12 w-12 rounded-full bg-muted-foreground/20"></div>
                        <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex justify-between items-center">
                                <div className="h-4 w-1/3 rounded bg-muted-foreground/20"></div>
                                <div className="h-3 w-1/6 rounded bg-muted-foreground/20"></div>
                            </div>
                            <div className="h-3 w-3/4 rounded bg-muted-foreground/20"></div>
                        </div>
                    </div>
                ))}
            </div>
        </ScrollArea>
      </div>
    );
  }


  return (
    <div className="flex flex-col h-screen">
      <header className="p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Chats</h1>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <MessageSquarePlus className="h-5 w-5" />
            <span className="sr-only">New Chat</span>
          </Button>
        </div>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search chats..."
            className="pl-10 h-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <ScrollArea className="flex-grow">
        <div className="divide-y divide-border">
          {filteredChats.length > 0 ? filteredChats.map((chat) => (
            <Link key={chat.id} href={`/chat/${chat.id}`} legacyBehavior>
              <a className="flex items-center space-x-3 p-4 hover:bg-accent transition-colors">
                <UserAvatar user={chat.partner} size="lg" /> {/* Made avatar slightly larger */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className="font-medium truncate text-base">{chat.partner.name || chat.partner.username}</h3>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formattedTimestamps[chat.id] || '...'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                    {chat.unreadCount && chat.unreadCount > 0 && (
                      <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                        {chat.unreadCount > 9 ? '9+' : chat.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </a>
            </Link>
          )) : (
             <div className="text-center py-10 px-4 flex flex-col items-center justify-center h-[calc(100vh-200px)]">
                <Users className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">
                    {searchTerm ? "No chats found" : "No active chats"}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                    {searchTerm ? "Try a different search term." : "Start a new conversation to see it here."}
                </p>
                {!searchTerm && (
                    <Button className="mt-6">
                        <MessageSquarePlus className="mr-2 h-4 w-4" /> New Chat
                    </Button>
                )}
             </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

