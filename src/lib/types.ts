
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
  isFollowing?: boolean; // For follow/unfollow buttons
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
  // replies?: Comment[]; // Future: for replies to voice notes
}

export interface Post {
  id: string;
  author: User;
  caption?: string | null;
  imageUrl?: string | null;
  videoUrl?: string | null; // Future use
  
  // Voice note properties on the post itself (summary or primary voice note)
  voiceNoteUrl?: string | null; 
  voiceNoteDuration?: string | null; 

  voiceNotes?: VoiceNote[]; // Array of distinct voice notes attached as comments/replies
  voiceNotesCount?: number; // Denormalized count of voice notes

  likesCount: number;
  commentsCount: number;
  viewsCount?: number;
  shareCount?: number; // For share icon count
  timestamp: any; // Firestore Timestamp, will be Date or string on client
  isLiked?: boolean; // For like button state
  dataAiHint?: string; // For placeholder images
}

export interface Comment {
  id: string;
  author: User;
  text: string;
  timestamp: string;
}

export interface Story { // Can be used for Status as well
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
  sender: User; // or 'currentUser' | 'partner'
  text: string;
  timestamp: string;
  isRead?: boolean;
}

// For mock data, user on AuthForm and Upload page
export const mockCurrentUser: User = {
  id: 'user-current',
  name: 'Alex Johnson',
  username: 'alexj_codes',
  avatarUrl: 'https://placehold.co/100x100.png',
  dataAiHint: 'profile current user',
  bio: 'This is a mock bio for the current user.',
  postsCount: 10,
  followersCount: 150,
  followingCount: 75,
  isCurrentUser: true,
};
