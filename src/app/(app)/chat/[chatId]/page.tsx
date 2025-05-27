
"use client";

import type { ChangeEvent, FormEvent} from 'react';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send, Paperclip, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import UserAvatar from '@/components/app/UserAvatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { ChatMessage, User, ChatListItem } from '@/lib/types';
import { cn } from '@/lib/utils';

// Mock data - in a real app, this would come from a store or API
const mockCurrentUser: User = {
  id: "currentUser",
  username: "me",
  name: "My Full Name",
  avatarUrl: "https://placehold.co/100x100.png?p=currentUser",
};

// Re-using chat list mock data to find participant info
// This would typically be fetched or live in a global store
const mockChatList: ChatListItem[] = [
  {
    id: "chat1",
    participants: [ { id: "u1", username: "janedoe", name: "Jane Doe", avatarUrl: "https://placehold.co/100x100.png?c=1" }, mockCurrentUser ],
    lastMessage: { id: "msg1", sender: { id: "u1", username: "janedoe", name: "Jane Doe" }, receiver: mockCurrentUser, text: "Hey, how are you?", timestamp: new Date(Date.now() - 3600 * 1000).toISOString() },
    unreadCount: 2,
  },
  {
    id: "chat2",
    participants: [ { id: "u2", username: "johnsmith", name: "John Smith", avatarUrl: "https://placehold.co/100x100.png?c=2" }, mockCurrentUser ],
    lastMessage: { id: "msg2", sender: mockCurrentUser, receiver: { id: "u2", username: "johnsmith", name: "John Smith" }, text: "Meeting at 5?", timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString() },
    unreadCount: 0,
  },
   {
    id: "chat3",
    participants: [ { id: "u3", username: "newfriend", name: "New Friend", avatarUrl: "https://placehold.co/100x100.png?c=3" }, mockCurrentUser ],
    lastMessage: { id: "msg3", sender: { id: "u3", username: "newfriend", name: "New Friend" }, receiver: mockCurrentUser, text: "Hi! We met at the conference.", timestamp: new Date(Date.now() - 3600 * 1000 * 24).toISOString() },
    unreadCount: 1,
  },
];

const allMockMessages: { [chatId: string]: ChatMessage[] } = {
  "chat1": [
    { id: "m1-1", sender: { id: "u1", username: "janedoe", name: "Jane Doe", avatarUrl: "https://placehold.co/100x100.png?c=1" }, receiver: mockCurrentUser, text: "Hey, how are you?", timestamp: new Date(Date.now() - 3600 * 1000 * 1.5).toISOString() },
    { id: "m1-2", sender: mockCurrentUser, receiver: { id: "u1", username: "janedoe", name: "Jane Doe" }, text: "I'm good, thanks! Just chilling. You?", timestamp: new Date(Date.now() - 3600 * 1000 * 1.4).toISOString() },
    { id: "m1-3", sender: { id: "u1", username: "janedoe", name: "Jane Doe", avatarUrl: "https://placehold.co/100x100.png?c=1" }, receiver: mockCurrentUser, text: "Doing well! Just working on some new designs for XapZap.", timestamp: new Date(Date.now() - 3600 * 1000 * 1.3).toISOString() },
    { id: "m1-4", sender: mockCurrentUser, receiver: { id: "u1", username: "janedoe", name: "Jane Doe" }, text: "Oh, cool! Sounds exciting!", timestamp: new Date(Date.now() - 3600 * 1000 * 1.2).toISOString() },
  ],
  "chat2": [
    { id: "m2-1", sender: mockCurrentUser, receiver: { id: "u2", username: "johnsmith", name: "John Smith" }, text: "Hey John, are we still on for the project review at 3 PM?", timestamp: new Date(Date.now() - 3600 * 1000 * 4).toISOString() },
    { id: "m2-2", sender: { id: "u2", username: "johnsmith", name: "John Smith", avatarUrl: "https://placehold.co/100x100.png?c=2" }, receiver: mockCurrentUser, text: "Yep, all set! I've got the slides ready.", timestamp: new Date(Date.now() - 3600 * 1000 * 3.9).toISOString() },
    { id: "m2-3", sender: mockCurrentUser, receiver: { id: "u2", username: "johnsmith", name: "John Smith" }, text: "Great, see you then!", timestamp: new Date(Date.now() - 3600 * 1000 * 3.8).toISOString() },
    { id: "msg2", sender: mockCurrentUser, receiver: { id: "u2", username: "johnsmith", name: "John Smith" }, text: "Meeting at 5?", timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString() }, // Last message from list
  ],
  "chat3": [
     { id: "msg3", sender: { id: "u3", username: "newfriend", name: "New Friend" }, receiver: mockCurrentUser, text: "Hi! We met at the conference.", timestamp: new Date(Date.now() - 3600 * 1000 * 24).toISOString() },
    { id: "m3-2", sender: mockCurrentUser, receiver: { id: "u3", username: "newfriend", name: "New Friend" }, text: "Oh hey! Yes, I remember. Good to hear from you!", timestamp: new Date(Date.now() - 3600 * 1000 * 23).toISOString() },
  ]
};

export default function ChatDetailPage({ params }: { params: { chatId: string } }) {
  const router = useRouter();
  const chatId = params.chatId;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatPartner, setChatPartner] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState("");
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chatDetails = mockChatList.find(chat => chat.id === chatId);
    if (chatDetails) {
      const partner = chatDetails.participants.find(p => p.id !== mockCurrentUser.id);
      setChatPartner(partner || null); // Fallback to null if partner not found
      setMessages(allMockMessages[chatId] || [{id: 'fallback', sender: partner || mockCurrentUser , receiver: mockCurrentUser, text: `No messages yet with ${partner?.name || 'this user'}. Start the conversation!`, timestamp: new Date().toISOString()}]);
    } else {
      // Fallback for unknown chat ID
      setChatPartner({id: 'unknown', name: 'Unknown User', username: 'unknown'});
      setMessages([{id: 'notfound', sender: mockCurrentUser, receiver: mockCurrentUser, text: 'Chat not found. Select a chat from the list.', timestamp: new Date().toISOString()}]);
    }
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === "" || !chatPartner) return;

    const messageToSend: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random()}`, // More unique ID
      sender: mockCurrentUser,
      receiver: chatPartner, // Ensure chatPartner is not null
      text: newMessage.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages(prevMessages => [...prevMessages, messageToSend]);
    setNewMessage("");
  };
  
  if (!chatPartner) {
      // Could show a loading state or a "chat not found" message more prominently
      return (
        <div className="flex flex-col h-screen">
            <header className="flex items-center p-3 border-b sticky top-0 bg-background z-10">
                <Button variant="ghost" size="icon" className="mr-2" onClick={() => router.back()}>
                    <ArrowLeft />
                </Button>
                <p className="font-semibold">Loading chat...</p>
            </header>
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <p>Loading chat details or chat not found.</p>
            </div>
        </div>
      );
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)] md:h-screen"> {/* Adjust height for mobile bottom nav */}
      {/* Header */}
      <header className="flex items-center p-3 border-b sticky top-0 bg-background z-10">
        <Button variant="ghost" size="icon" className="mr-2" onClick={() => router.push('/chat')}>
          <ArrowLeft />
        </Button>
        <UserAvatar user={chatPartner} size="md" />
        <div className="ml-3">
          <p className="font-semibold">{chatPartner.name}</p>
          <p className="text-xs text-muted-foreground">@{chatPartner.username}</p>
        </div>
      </header>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4 space-y-4 bg-muted/20">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex items-end space-x-2 max-w-[85%] md:max-w-[75%]",
              msg.sender.id === mockCurrentUser.id ? "ml-auto flex-row-reverse space-x-reverse" : ""
            )}
          >
            {msg.sender.id !== mockCurrentUser.id && <UserAvatar user={msg.sender} size="sm" className="self-end mb-1"/>}
            <div
              className={cn(
                "p-3 rounded-xl shadow",
                msg.sender.id === mockCurrentUser.id
                  ? "bg-primary text-primary-foreground rounded-br-none"
                  : "bg-card text-card-foreground rounded-bl-none"
              )}
            >
              <p className="text-sm">{msg.text}</p>
              <p className={cn(
                  "text-xs mt-1",
                  msg.sender.id === mockCurrentUser.id ? "text-primary-foreground/70 text-right" : "text-muted-foreground text-left"
                )}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </ScrollArea>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="flex items-center p-3 border-t bg-background sticky bottom-0">
        <Button variant="ghost" size="icon" className="mr-2 text-muted-foreground">
          <Paperclip />
        </Button>
        <Input
          type="text"
          value={newMessage}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 mr-2"
          autoComplete="off"
        />
        {newMessage.trim() ? (
          <Button type="submit" size="icon">
            <Send />
          </Button>
        ) : (
          <Button type="button" size="icon" className="text-muted-foreground">
            <Mic />
          </Button>
        )}
      </form>
    </div>
  );
}

    