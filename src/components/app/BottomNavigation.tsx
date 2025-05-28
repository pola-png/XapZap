
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, MessageCircle, PlusSquare, User, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const navItemsConfig = [
  { href: '/', label: 'Home', icon: Home, requiresAuth: false },
  { href: '/chat', label: 'Chat', icon: MessageCircle, requiresAuth: true },
  { href: '/upload', label: 'Upload', icon: PlusSquare, requiresAuth: true, action: 'alert_upload' as const },
  { href: '/status', label: 'Status', icon: Bell, requiresAuth: true },
  { href: '/profile', label: 'Profile', icon: User, requiresAuth: true },
];

export default function BottomNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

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
              linkHref = '#'; // Keep href valid for Link, but onClick will prevent actual navigation
              linkOnClick = (e) => {
                e.preventDefault();
                alert('Please sign in to create a post.');
              };
            } else {
              linkHref = '/auth/sign-in';
            }
          }

          return (
            <Link
              key={item.href} // Use original href for key to ensure stable identity
              href={isLoadingAuth ? '#' : linkHref} // Prevent navigation while auth is loading
              onClick={(e) => {
                if (isLoadingAuth) {
                  e.preventDefault(); // Prevent navigation if auth state is not yet determined
                  return;
                }
                if (linkOnClick) {
                  linkOnClick(e);
                }
              }}
              className={cn(
                'flex flex-col items-center justify-center rounded-md p-2 text-sm font-medium transition-all duration-150 ease-in-out hover:bg-accent focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-background',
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
              <span className="mt-0.5 text-xs sr-only">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
    