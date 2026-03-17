'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUser } from '@/firebase/auth-provider';
import { useAuth } from '@/firebase/provider';
import { signOut } from 'firebase/auth';
import { LogOut, Moon, Sun } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Skeleton } from './ui/skeleton';
import { useTheme } from 'next-themes';
import { PLACEHOLDER_DRIVER_IMAGE } from '@/lib/constants';
import Image from 'next/image';

export function UserNav() {
    const auth = useAuth();
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const { theme, setTheme } = useTheme();

    const handleLogout = async () => {
        if (auth) {
            await signOut(auth);
            router.push('/login');
        }
    };
    
    if (isUserLoading) {
        return <Skeleton className="h-9 w-9 rounded-full" />;
    }

    if (!user) {
        return null;
    }

    const userPhoto = user.photoURL || PLACEHOLDER_DRIVER_IMAGE;
    const userInitial = user.email ? user.email[0].toUpperCase() : 'U';

    return (
        <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
            <Avatar className="h-9 w-9">
                {user.photoURL ? (
                    <Image 
                        src={userPhoto} 
                        alt={user.email || 'Usuario'} 
                        width={36}
                        height={36}
                        className="aspect-square h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                    />
                ) : (
                    <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                        {userInitial}
                    </AvatarFallback>
                )}
            </Avatar>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user.displayName || 'Admin'}</p>
                <p className="text-xs leading-none text-muted-foreground">
                {user.email}
                </p>
            </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
              <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Cerrar Sesión</span>
            </DropdownMenuItem>
        </DropdownMenuContent>
        </DropdownMenu>
    );
}
