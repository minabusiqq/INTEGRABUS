'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Loader, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useSettings } from '@/firebase/settings-provider';

const formSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export default function LoginPage() {
  const { toast } = useToast();
  const auth = useAuth();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const [showPassword, setShowPassword] = useState(false);
  const { integrabusLogoUrl } = useSettings();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace('/');
    }
  }, [user, isUserLoading, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'Firebase Auth is not available. Please try again later.',
      });
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password);
      router.push('/');
    } catch (error: any) {
      console.error('Login error:', error);
      let description = 'An unexpected error occurred. Please try again.';
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        description = 'Email o contraseña inválidos. Por favor, revisa tus credenciales.';
      }
      toast({
        variant: 'destructive',
        title: 'Error de Inicio de Sesión',
        description,
      });
    }
  }

  if (isUserLoading || user) {
    return (
       <div className="flex h-screen w-screen items-center justify-center">
        <Loader className="h-16 w-16 animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <div className="animated-gradient-bg absolute inset-0 z-0"></div>
      <div className="relative z-10 flex flex-grow flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm">
            <div className="bg-card text-card-foreground p-6 rounded-lg shadow-lg">
                <div className="mb-6 flex flex-col items-center">
                    <div className="flex justify-center mb-4">
                        <img src={integrabusLogoUrl} alt="Integrabus Logo" style={{width: '180px', height: 'auto', objectFit: 'contain'}} />
                    </div>
                    <p className="text-muted-foreground">Inicia sesión en tu cuenta</p>
                </div>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                            <Input
                                placeholder="admin@integrafleet.com"
                                {...field}
                                type="email"
                                autoComplete="email"
                            />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Contraseña</FormLabel>
                            <div className="relative">
                            <FormControl>
                                <Input
                                placeholder="••••••••"
                                {...field}
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                className="pr-10"
                                />
                            </FormControl>
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                            </div>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting && (
                        <Loader className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Iniciar Sesión
                    </Button>
                    </form>
                </Form>
                
                <p className="mt-4 text-center text-sm text-muted-foreground">
                    ¿Eres conductor?{' '}
                    <Link
                    href="/checklist"
                    className="font-semibold text-primary hover:underline"
                    >
                    Completa tu checklist acá
                    </Link>
                </p>
            </div>
        </div>
      </div>
      <footer className="relative z-10 w-full py-4 text-center text-xs text-white/70 font-sans">
        INTEGRABUS | UN SISTEMA CREADO PARA MINABUS TODOS LOS DERECHOS RESERVADOS @2025
      </footer>
    </div>
  );
}
