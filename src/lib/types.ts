
export interface User {
  id: string;
  username: string;
  name: string;
  avatarUrl?: string;
  bio?: string;
  phoneNumber?: string; // Added based on registration requirements
}

export interface Comment {
  id: string;
  user: User;
  text?: string;
  voiceNoteUrl?: string; // For voice notes
  createdAt: string; // ISO date string
}

export interface Post {
  id:string;
  user: User;
  text?: string;
  imageUrl?: string;
  dataAiHint?: string; // For AI image search keywords
  videoUrl?: string; // For future video support
  likes: number;
  comments: Comment[]; // Simplified for now, could be just a count or fetched separately
  viewCount: number;
  shares: number; // Simplified share count
  isLiked?: boolean; // Client-side state
  isSaved?: boolean; // Client-side state
  createdAt: string; // ISO date string
}

export interface Story {
  id: string;
  user: User;
  type: 'image' | 'video' | 'text';
  mediaUrl?: string; // For image/video
  text?: string; // For text stories
  createdAt: string; // ISO date string
  duration?: number; // Optional duration for stories
}

export interface ChatMessage {
  id: string;
  sender: User;
  receiver: User;
  text?: string;
  imageUrl?: string;
  voiceNoteUrl?: string;
  timestamp: string; // ISO date string
  isRead?: boolean;
}

export interface ChatListItem {
  id: string; // Chat ID (e.g., conversation ID)
  participants: User[]; // Users involved in the chat
  lastMessage: ChatMessage;
  unreadCount: number;
}
