
// Defines the core data structures for the application.

export interface User {
  id: string;
  name?: string | null;
  username: string;
  email?: string | null;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  dataAiHint?: string; // For placeholder images on avatars
  bio?: string | null;
  postsCount?: number;
  followersCount?: number;
  followingCount?: number;
  isCurrentUser?: boolean; // To distinguish the logged-in user
  isFollowing?: boolean; // For follow/unfollow buttons (can be client-side for mock)
  createdAt?: any; // For Firestore serverTimestamp, will be Date object on client
}

export interface VoiceNote {
  id: string;
  author: User;
  url: string; // Mock URL for now
  duration: string; // e.g., "0:45"
  timestamp: string; // ISO string
  likesCount: number;
  isLiked?: boolean; // For client-side like state
}

export interface Comment {
  id: string;
  author: User;
  text: string;
  timestamp: string; // ISO string
  likesCount: number;
  isLiked?: boolean; // For client-side like state
  replies?: Comment[]; // For nested replies
}

export interface Post {
  id: string;
  author: User;
  caption?: string | null;
  imageUrl?: string | null;
  videoUrl?: string | null; // Future use
  
  voiceNoteUrl?: string | null; 
  voiceNoteDuration?: string | null; 

  voiceNotes?: VoiceNote[]; 
  voiceNotesCount?: number; 

  comments?: Comment[]; // Array of top-level comments
  commentsCount: number; // Total number of comments (can be derived or stored)

  likesCount: number;
  viewsCount?: number;
  shareCount?: number;
  savesCount?: number; 
  timestamp: any; 
  isLiked?: boolean; 
  isSaved?: boolean; // Added for save button state
  dataAiHint?: string; 
}

export interface Story { 
  id: string;
  user: User;
  imageUrl: string;
  dataAiHint?: string;
  timestamp: string;
  viewed?: boolean;
}

export interface Chat {
  id: string;
  partner: User;
  lastMessage: string;
  lastMessageTimestamp: string;
  unreadCount?: number;
}

export interface Message {
  id:string;
  chatId: string;
  sender: User; 
  text: string;
  timestamp: string;
  isRead?: boolean;
}

export const mockCurrentUser: User = {
  id: 'user-current', // This ID should ideally be dynamic based on actual Firebase auth user
  name: 'Alex Johnson', // This should be fetched from the user's profile or Firebase Auth
  username: 'alexj_codes', // This should be fetched
  avatarUrl: 'https://placehold.co/100x100.png',
  dataAiHint: 'profile current user',
  bio: 'This is a mock bio for the current user.',
  postsCount: 10,
  followersCount: 150,
  followingCount: 75,
  isCurrentUser: true,
};
