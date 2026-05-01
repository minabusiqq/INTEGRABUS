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
import { useAuth, useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { Loader } from 'lucide-react';
import Link from 'next/link';
import { Icons } from '@/components/icons';

const formSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

// LISTA DE ADMINISTRADORES AUTORIZADOS
const adminEmails = [
    'minabusiqq@gmail.com',
    'controloperacional@minabus.cl',
    'mb@minabus.cl'
];

// LISTA NEGRA (BLOQUEO DE REGISTRO)
const BLACKLISTED_EMAILS = [
  'facosta@minabus.cl',
  'aocaranza@minabus.cl',
  'jltobar@minabus.cl'
];

export default function SignUpPage() {
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });
  
  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const emailLower = values.email.toLowerCase();

    // Verificación de lista negra
    if (BLACKLISTED_EMAILS.includes(emailLower)) {
      toast({
        variant: 'destructive',
        title: 'Registro Denegado',
        description: 'Este correo electrónico ha sido bloqueado por el administrador.',
      });
      return;
    }

    if (!auth || !firestore) {
      toast({
        variant: 'destructive',
        title: 'System Error',
        description: 'Firebase is not available. Please try again later.',
      });
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      const newUser = userCredential.user;
      
      const userRole = adminEmails.includes(emailLower) ? 'admin' : 'viewer';

      // Create the user profile document with the determined role.
      await setDoc(doc(firestore, 'userProfiles', newUser.uid), {
        uid: newUser.uid,
        email: newUser.email,
        role: userRole,
        createdAt: serverTimestamp(),
      });

      toast({
        title: 'Account Created',
        description: `You have been successfully signed up with the role: ${userRole}.`,
      });
      router.push('/');
    } catch (error: any) {
      let description = 'An unexpected error occurred. Please try again.';
      if (error.code === 'auth/email-already-in-use') {
        description = 'This email is already registered. Please sign in.';
      }
      toast({
        variant: 'destructive',
        title: 'Sign-up Failed',
        description,
      });
    }
  }
  
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <Icons.logo className="h-12 w-12" />
          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            INTEGRABUS
          </h1>
          <p className="text-muted-foreground">Create a new account</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="••••••••"
                      {...field}
                      type="password"
                      autoComplete="new-password"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader className="mr-2 h-4 w-4 animate-spin" />
              )}
              Sign Up
            </Button>
          </form>
        </Form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}