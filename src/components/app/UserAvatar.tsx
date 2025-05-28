
'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/lib/types"; // Ensure User type is imported for dataAiHint

export interface UserAvatarProps {
  user?: User | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function UserAvatar({ user, className, size = 'md' }: UserAvatarProps) {
  const getInitials = (nameString?: string | null): string => {
    if (!nameString || nameString.trim() === "") return "??";
    
    const name = nameString.trim();
    // Split by space and filter out empty strings that can result from multiple spaces
    const names = name.split(' ').filter(n => n.length > 0);

    if (names.length === 0) return "??"; // Fallback if name was all spaces

    if (names.length === 1) {
      // If single name part, take up to 2 characters
      return names[0].substring(0, 2).toUpperCase();
    } else {
      // If multiple name parts, take first initial of the first part and first initial of the last part
      const firstInitial = names[0][0];
      const lastInitial = names[names.length - 1][0];
      return `${firstInitial}${lastInitial}`.toUpperCase();
    }
  };
  
  const avatarSizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-20 w-20 text-xl', // Increased size for xl
  };

  return (
    <Avatar className={`${avatarSizeClasses[size]} ${className}`}>
      <AvatarImage src={user?.avatarUrl ?? undefined} alt={user?.name ?? 'User Avatar'} data-ai-hint={user?.dataAiHint} />
      <AvatarFallback className="font-semibold">{getInitials(user?.name)}</AvatarFallback>
    </Avatar>
  );
}
