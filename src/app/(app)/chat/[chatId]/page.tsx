
'use client';

import type { Message, User, Chat } from '@/lib/types';
import UserAvatar from '@/components/app/UserAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Send, Paperclip, Smile } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';


// Mock data - In a real app, this would come from a store or API
const mockCurrentUser: User = {
  id: 'user-current',
  name: 'You',
  avatarUrl: 'https://placehold.co/100x100.png',
  username: 'currentuser',
};

const mockPartner1: User = { id: 'user1', name: 'Alice Wonderland', avatarUrl: 'https://placehold.co/100x100.png', username: 'alicew' };
const mockPartner2: User = { id: 'user2', name: 'Bob The Builder', avatarUrl: 'https://placehold.co/100x100.png', username: 'bobuilds'};

const mockDbMessages: Record<string, Message[]> = {
  chat1: [
    { id: 'msg1-1', chatId: 'chat1', sender: mockPartner1, text: "Hey, how are you doing?", timestamp: new Date(Date.now() - 3600 * 1000 * 1 - 60000 * 5).toISOString() },
    { id: 'msg1-2', chatId: 'chat1', sender: mockCurrentUser, text: "I'm good, thanks! Just working on some stuff. You?", timestamp: new Date(Date.now() - 3600 * 1000 * 1 - 60000 * 3).toISOString() },
    { id: 'msg1-3', chatId: 'chat1', sender: mockPartner1, text: "Same here. Let's catch up soon!", timestamp: new Date(Date.now() - 3600 * 1000 * 1).toISOString() },
  ],
  chat2: [
    { id: 'msg2-1', chatId: 'chat2', sender: mockPartner2, text: "Did you check out that new cafe?", timestamp: new Date(Date.now() - 3600 * 1000 * 5 - 60000 * 10).toISOString() },
    { id: 'msg2-2', chatId: 'chat2', sender: mockCurrentUser, text: "Not yet, is it good?", timestamp: new Date(Date.now() - 3600 * 1000 * 5 - 60000 * 8).toISOString() },
    { id: 'msg2-3', chatId: 'chat2', sender: mockPartner2, text: "Yeah, amazing coffee! We should go.", timestamp: new Date(Date.now() - 3600 * 1000 * 5 - 60000 * 6).toISOString() },
    { id: 'msg2-4', chatId: 'chat2', sender: mockCurrentUser, text: "Sounds good! I'm free tomorrow afternoon.", timestamp: new Date(Date.now() - 3600 * 1000 * 5).toISOString() },
  ],
};

const mockPartners: Record<string, User> = {
  chat1: mockPartner1,
  chat2: mockPartner2,
  chat3: { id: 'user3', name: 'Charlie Chaplin', avatarUrl: 'https://placehold.co/100x100.png', username: 'charliec'},
  chat4: { id: 'user4', name: 'Diana Prince', avatarUrl: 'https://placehold.co/100x100.png', username: 'dianap'},
}


export default function ChatDetailPage() {
  const params = useParams();
  const chatId = params.chatId as string;
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatPartner, setChatPartner] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simulate fetching chat details and messages
    if (chatId) {
      setMessages(mockDbMessages[chatId] || []);
      setChatPartner(mockPartners[chatId] || null);
    }
  }, [chatId]);

  useEffect(() => {
    // Scroll to bottom when messages change
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !chatPartner) return;

    const messageToSend: Message = {
      id: `msg-${Date.now()}`,
      chatId,
      sender: mockCurrentUser,
      text: newMessage.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages(prevMessages => [...prevMessages, messageToSend]);
    setNewMessage('');
  };
  
  const getFormattedTime = (isoTimestamp: string) => {
    return new Date(isoTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };


  if (!chatPartner) {
    return (
      <div className="flex flex-col h-screen items-center justify-center">
        <Loader /> <p className="mt-2 text-muted-foreground">Loading chat...</p>
         <Button variant="link" asChild className="mt-4">
          <Link href="/chat">Back to chats</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center space-x-3 p-3 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <Button variant="ghost" size="icon" className="h-9 w-9" asChild>
          <Link href="/chat">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <UserAvatar user={chatPartner} size="md" />
        <div>
          <h2 className="font-semibold text-base">{chatPartner.name || chatPartner.username}</h2>
          <p className="text-xs text-muted-foreground">Online</p> {/* Mock status */}
        </div>
      </header>

      <ScrollArea className="flex-grow p-4 space-y-4" ref={scrollAreaRef}>
        {messages.map((msg, index) => (
          <div
            key={msg.id}
            className={cn(
              "flex w-full max-w-[75%] flex-col gap-1",
              msg.sender.id === mockCurrentUser.id ? "ml-auto items-end" : "items-start"
            )}
          >
            <div
              className={cn(
                "rounded-lg p-3 text-sm shadow",
                msg.sender.id === mockCurrentUser.id
                  ? "bg-primary text-primary-foreground rounded-br-none"
                  : "bg-card text-card-foreground rounded-bl-none border"
              )}
            >
              <p>{msg.text}</p>
            </div>
            <span className="text-xs text-muted-foreground px-1">
              {getFormattedTime(msg.timestamp)}
            </span>
          </div>
        ))}
      </ScrollArea>

      <footer className="p-3 border-t bg-background sticky bottom-0">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" type="button" className="h-9 w-9 flex-shrink-0">
            <Smile className="h-5 w-5" />
          </Button>
          <Input
            type="text"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-grow h-10"
            autoComplete="off"
          />
          <Button variant="ghost" size="icon" type="button" className="h-9 w-9 flex-shrink-0">
            <Paperclip className="h-5 w-5" />
          </Button>
          <Button type="submit" size="icon" className="h-9 w-9 bg-primary hover:bg-primary/90 flex-shrink-0">
            <Send className="h-5 w-5 text-primary-foreground" />
          </Button>
        </form>
      </footer>
    </div>
  );
}


const Loader = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin h-8 w-8 text-primary">
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);
