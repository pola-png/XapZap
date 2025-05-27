
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MessageCircle, PlusSquare, User, Bell } from 'lucide-react'; // Added Bell for Status
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/chat', label: 'Chat', icon: MessageCircle },
  { href: '/upload', label: 'Upload', icon: PlusSquare },
  { href: '/status', label: 'Status', icon: Bell }, // Using Bell for Status/Updates
  { href: '/profile', label: 'Profile', icon: User },
];

export default function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href === '/profile' && pathname.startsWith('/profile'));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center rounded-md p-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <item.icon className={cn('h-6 w-6', isActive ? 'fill-primary/20' : '')} strokeWidth={isActive ? 2.5 : 2} />
              <span className="mt-1 text-xs sr-only">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
