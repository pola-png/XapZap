
'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/lib/types"; // Ensure User type is imported for dataAiHint

// Extended UserAvatarProps to be declared in the consuming component file if necessary,
// or defined here if this is the single source of truth for these props.
// For this example, we assume the consuming component might extend it for 'xl'.
export interface UserAvatarProps {
  user?: User | null; // Use the User type from lib/types
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl'; // Added 'xl'
}

export default function UserAvatar({ user, className, size = 'md' }: UserAvatarProps) {
  const getInitials = (name?: string | null) => {
    if (!name) return "??";
    const names = name.trim().split(' ');
    if (names.length === 1 && names[0].length > 0) {
      return names[0].substring(0, 2).toUpperCase();
    }
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };
  
  const avatarSizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-20 w-20 text-xl', // Added 'xl' size class
  };

  return (
    <Avatar className={`${avatarSizeClasses[size]} ${className}`}>
      <AvatarImage src={user?.avatarUrl ?? undefined} alt={user?.name ?? 'User Avatar'} data-ai-hint={user?.dataAiHint} />
      <AvatarFallback className="font-semibold">{getInitials(user?.name)}</AvatarFallback>
    </Avatar>
  );
}
