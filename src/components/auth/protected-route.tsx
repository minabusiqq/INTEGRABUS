'use client';

import { useUser } from '@/firebase/auth-provider';
import { useAuth } from '@/firebase/provider';
import { signOut } from 'firebase/auth';
import { Loader } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

// Define public paths that do not require authentication
const PUBLIC_PATHS = ['/login', '/signup', '/checklist', '/transferencia-tecnica'];

// LISTA NEGRA DE ACCESO (KICK-OUT AUTOMÁTICO)
const BLACKLISTED_EMAILS = [
  'facosta@minabus.cl',
  'aocaranza@minabus.cl',
  'jltobar@minabus.cl'
];

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isPublicPath = PUBLIC_PATHS.some(path => pathname.startsWith(path));

  useEffect(() => {
    // Si el usuario está en la lista negra, lo expulsamos inmediatamente
    if (user && BLACKLISTED_EMAILS.includes(user.email?.toLowerCase() || "")) {
      if (auth) {
        signOut(auth).then(() => {
          router.replace('/login');
        });
      }
      return;
    }

    // If the user data is still loading, or if it's a public path, do nothing.
    if (isUserLoading || isPublicPath) {
      return;
    }

    // If loading is finished and there's no user, redirect to login.
    if (!user) {
      router.replace('/login');
    }
  }, [isUserLoading, user, isPublicPath, pathname, router, auth]);


  // While loading, if we are on a protected path, show a full-screen loader.
  if (isUserLoading && !isPublicPath) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader className="h-16 w-16 animate-spin" />
      </div>
    );
  }
  
  // If the path is public, we can render the content immediately.
  if (isPublicPath) {
    return <>{children}</>;
  }

  // If we have a user and it's a protected path, render the children.
  if (user && !BLACKLISTED_EMAILS.includes(user.email?.toLowerCase() || "")) {
    return <>{children}</>;
  }

  // Fallback loader
  return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader className="h-16 w-16 animate-spin" />
      </div>
  );
}
