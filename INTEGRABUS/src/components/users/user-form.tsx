'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { addUser, addUserToAuth } from '@/lib/users';
import { useFirestore, useAuth } from '@/firebase/provider';

const formSchema = z.object({
  email: z.string().email('Email inválido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

type UserFormSchema = z.infer<typeof formSchema>;

export function UserForm() {
  const router = useRouter();
  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();

  const form = useForm<UserFormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: UserFormSchema) {
    if (!firestore || !auth) {
      toast({
        variant: 'destructive',
        title: 'Error de Sistema',
        description: 'La base de datos o la autenticación no está disponible.',
      });
      return;
    }
    
    try {
      // 1. Create user in Firebase Auth using the new centralized function
      const uid = await addUserToAuth(auth, values.email, values.password);

      // 2. Add user profile to Firestore with 'admin' role. The custom claim will be set by the backend.
      await addUser(firestore, {
        uid: uid,
        email: values.email,
        role: 'admin',
      });
      
      toast({
        title: 'Usuario Agregado',
        description: `El usuario ${values.email} ha sido registrado como administrador.`,
      });
      
      router.push('/users');
      router.refresh();

    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        form.setError('email', {
          type: 'manual',
          message: 'Este correo electrónico ya está en uso. Por favor, utiliza otro.',
        });
      } else {
        console.error('Error creando usuario:', error);
        toast({
          variant: 'destructive',
          title: 'Error al Crear Usuario',
          description: error.message || 'Ocurrió un error inesperado. Por favor, inténtalo de nuevo.',
        });
      }
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Datos del Nuevo Usuario</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correo Electrónico</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="ejemplo@integrafleet.com"
                      type="email"
                      {...field}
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
                  <FormControl>
                    <Input
                      placeholder="••••••••"
                      type="password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Usuario
          </Button>
        </div>
      </form>
    </Form>
  );
}
