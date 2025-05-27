
'use client';

import type { Chat, User } from '@/lib/types';
import UserAvatar from '@/components/app/UserAvatar';
import Link from 'next/link';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';

const mockUser1: User = { id: 'user1', name: 'Alice Wonderland', username: 'alicew', avatarUrl: 'https://placehold.co/100x100.png' };
const mockUser2: User = { id: 'user2', name: 'Bob The Builder', username: 'bobuilds', avatarUrl: 'https://placehold.co/100x100.png' };
const mockUser3: User = { id: 'user3', name: 'Charlie Chaplin', username: 'charliec', avatarUrl: 'https://placehold.co/100x100.png' };
const mockUser4: User = { id: 'user4', name: 'Diana Prince', username: 'dianap', avatarUrl: 'https://placehold.co/100x100.png' };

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

  useEffect(() => {
    // Simulate client-side fetching or initialization
    setClientChats(mockChats);
  }, []);
  
  const filteredChats = useMemo(() => {
    if (!searchTerm) return clientChats;
    return clientChats.filter(chat =>
      chat.partner.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.partner.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, clientChats]);

  // To avoid hydration mismatch for timestamps
  const getFormattedTimestamp = (isoTimestamp: string) => {
    const date = new Date(isoTimestamp);
    const now = new Date();
    const diffSeconds = Math.round((now.getTime() - date.getTime()) / 1000);

    if (diffSeconds < 60) return `${diffSeconds}s`;
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h`;
    if (diffSeconds < 86400 * 7) return `${Math.floor(diffSeconds / 86400)}d`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };


  return (
    <div className="flex flex-col h-screen">
      <header className="p-4 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <h1 className="text-xl font-semibold">Chats</h1>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search chats..."
            className="pl-10"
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
                <UserAvatar user={chat.partner} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className="font-medium truncate">{chat.partner.name || chat.partner.username}</h3>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {getFormattedTimestamp(chat.lastMessageTimestamp)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                    {chat.unreadCount && chat.unreadCount > 0 && (
                      <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </a>
            </Link>
          )) : (
             <div className="text-center py-10 px-4">
                <p className="text-muted-foreground">
                    {searchTerm ? "No chats match your search." : "You have no active chats."}
                </p>
             </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
