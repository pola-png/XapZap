
// Defines the core data structures for the application.

export interface User {
  id: string;
  name?: string | null;
  username?: string | null;
  email?: string | null; // Added email to user profile data
  phoneNumber?: string | null; // Added phone number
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

export interface Post {
  id: string;
  author: User;
  caption?: string | null;
  imageUrl?: string | null;
  videoUrl?: string | null; // Future use
  voiceNoteUrl?: string | null;
  voiceNoteDuration?: string | null; // e.g., "0:45"
  likesCount: number;
  commentsCount: number;
  viewsCount?: number;
  timestamp: string; // Or Date object, string for simplicity in mock data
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
