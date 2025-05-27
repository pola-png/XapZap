
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MessageCircle, PlusSquare, User, Bell } from 'lucide-react'; // Using Bell for Status for now
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/chat', label: 'Chat', icon: MessageCircle },
  { href: '/upload', label: 'Upload', icon: PlusSquare },
  { href: '/status', label: 'Status', icon: Bell }, // Changed from Activity to Status
  { href: '/profile', label: 'Profile', icon: User },
];

export default function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur-sm shadow-top">
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
        {navItems.map((item) => {
          // More robust active check: profile and its sub-routes, chat and its sub-routes
          const isActive = 
            pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center rounded-md p-2 text-sm font-medium transition-all duration-150 ease-in-out hover:bg-accent focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-background',
                isActive ? 'text-primary scale-105' : 'text-muted-foreground hover:text-accent-foreground',
                'h-14 w-14 sm:h-16 sm:w-16' // Consistent tap target size
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <item.icon 
                className={cn('h-6 w-6 transition-transform duration-150 ease-in-out', isActive ? 'scale-110' : '')} 
                strokeWidth={isActive ? 2.5 : 2} 
                fill={isActive && item.icon !== PlusSquare ? 'currentColor' : 'none'} // Fill active icon (not plus square)
              />
              <span className="mt-0.5 text-xs sr-only">{item.label}</span> {/* Label for accessibility */}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
