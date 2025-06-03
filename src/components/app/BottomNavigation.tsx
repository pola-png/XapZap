
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, MessageCircle, PlusSquare, User, Bell as BellIconLucide } from 'lucide-react'; // Renamed Bell to BellIconLucide to avoid conflict
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const navItemsConfig = [
  { href: '/', label: 'Home', icon: Home, requiresAuth: false, countKey: 'home' as const },
  { href: '/chat', label: 'Chat', icon: MessageCircle, requiresAuth: true, countKey: 'chat' as const },
  { href: '/upload', label: 'Upload', icon: PlusSquare, requiresAuth: true, action: 'alert_upload' as const, countKey: 'upload' as const },
  { href: '/status', label: 'Status', icon: BellIconLucide, requiresAuth: true, countKey: 'status' as const }, // Using BellIconLucide for Status
  { href: '/profile', label: 'Profile', icon: User, requiresAuth: true, countKey: 'profile' as const },
];

type NavItemCountKeys = 'home' | 'chat' | 'upload' | 'status' | 'profile' | 'notifications';

export default function BottomNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Mock notification counts
  const [notificationCounts, setNotificationCounts] = useState<Record<NavItemCountKeys, number>>({
    home: 0,
    chat: 5, // Mock unread messages
    upload: 0,
    status: 3, // Mock unviewed statuses
    profile: 2, // Mock new followers
    notifications: 0, // This would be for a general notification icon if present here
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsLoadingAuth(false);
      // In a real app, fetch notification counts here after user auth
    });
    return () => unsubscribe();
  }, []);

  const renderBadge = (count: number) => {
    if (isLoadingAuth || count === 0) return null;
    return (
      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white leading-none">
        {count > 9 ? '9+' : count}
      </span>
    );
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur-sm shadow-top">
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
        {navItemsConfig.map((item) => {
          const isActuallyActive =
            pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href));

          let linkHref = item.href;
          let linkOnClick: React.MouseEventHandler<HTMLAnchorElement> | undefined = undefined;

          if (item.requiresAuth && !isLoadingAuth && !currentUser) {
            if (item.action === 'alert_upload') {
              linkHref = '#'; 
              linkOnClick = (e) => {
                e.preventDefault();
                alert('Please sign in to create a post.');
              };
            } else {
              linkHref = '/auth/sign-in';
            }
          }
          
          const count = notificationCounts[item.countKey as NavItemCountKeys] || 0;

          return (
            <Link
              key={item.href} 
              href={isLoadingAuth ? '#' : linkHref} 
              onClick={(e) => {
                if (isLoadingAuth) {
                  e.preventDefault(); 
                  return;
                }
                if (linkOnClick) {
                  linkOnClick(e);
                }
              }}
              className={cn(
                'relative flex flex-col items-center justify-center rounded-md p-2 text-sm font-medium transition-all duration-150 ease-in-out hover:bg-accent focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-background',
                isActuallyActive
                  ? 'text-primary scale-105'
                  : 'text-muted-foreground hover:text-accent-foreground',
                'h-14 w-14 sm:h-16 sm:w-16',
                isLoadingAuth ? 'cursor-default opacity-50' : ''
              )}
              aria-current={isActuallyActive ? 'page' : undefined}
              aria-disabled={isLoadingAuth}
              tabIndex={isLoadingAuth ? -1 : undefined}
            >
              <item.icon
                className={cn('h-6 w-6 transition-transform duration-150 ease-in-out', isActuallyActive ? 'scale-110' : '')}
                strokeWidth={isActuallyActive ? 2.5 : 2}
                fill={isActuallyActive && item.icon !== PlusSquare ? 'currentColor' : 'none'}
              />
              {renderBadge(count)}
              <span className="mt-0.5 text-xs sr-only">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
    
