import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from '@/lib/types'; // Assuming a User type definition

interface UserAvatarProps {
  user?: Pick<User, 'name' | 'avatarUrl'>;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function UserAvatar({ user, className, size = 'md' }: UserAvatarProps) {
  const getInitials = (name?: string) => {
    if (!name) return "??";
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };
  
  const avatarSizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-16 w-16 text-lg',
  };

  return (
    <Avatar className={`${avatarSizeClasses[size]} ${className}`}>
      <AvatarImage src={user?.avatarUrl} alt={user?.name || 'User Avatar'} />
      <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
    </Avatar>
  );
}
