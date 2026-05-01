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
import { Loader, Eye, EyeOff, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useSettings } from '@/firebase/settings-provider';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  email: z.string().email('Email inválido.').trim(),
  password: z.string().min(1, 'La contraseña es requerida.'),
});

// LISTA NEGRA DE ACCESO (BLOQUEO TOTAL)
const BLACKLISTED_EMAILS = [
  'facosta@minabus.cl',
  'aocaranza@minabus.cl',
  'jltobar@minabus.cl'
];

export default function LoginPage() {
  const { toast } = useToast();
  const auth = useAuth();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const { integrabusLogoUrl } = useSettings();

  useEffect(() => {
    if (!isUserLoading && user) {
      // Doble verificación en redirección para usuarios bloqueados
      if (BLACKLISTED_EMAILS.includes(user.email?.toLowerCase() || "")) {
        return; 
      }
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
    setLoginError(null);
    const emailLower = values.email.toLowerCase();

    // Verificación previa al intento de login - MENSAJE CAMUFLADO SEGÚN SOLICITUD
    if (BLACKLISTED_EMAILS.includes(emailLower)) {
      setLoginError("ACCESO DENEGADO ERROR DE AUTENTICACION");
      toast({
        variant: 'destructive',
        title: 'Error de Autenticación',
        description: 'No se pudo validar el acceso al servidor. Verifique sus datos e intente nuevamente.',
      });
      return;
    }

    if (!auth) {
      setLoginError("Error de conexión: El servicio de autenticación no está disponible.");
      return;
    }
    
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password);
      router.push('/');
    } catch (error: any) {
      console.error('Login error:', error);
      let message = "Credenciales inválidas. Por favor verifica tus datos.";
      
      if (error.code === 'auth/user-not-found') {
        message = "El usuario no existe en este proyecto.";
      } else if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        message = "Email o contraseña incorrectos.";
      }
      
      setLoginError(message);
      toast({
        variant: 'destructive',
        title: 'Fallo en Inicio de Sesión',
        description: message,
      });
    }
  }

  if (isUserLoading || (user && !BLACKLISTED_EMAILS.includes(user.email?.toLowerCase() || ""))) {
    return (
       <div className="flex h-screen w-screen items-center justify-center">
        <Loader className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <div className="animated-gradient-bg absolute inset-0 z-0"></div>
      <div className="relative z-10 flex flex-grow flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm">
            <div className="bg-card text-card-foreground p-8 rounded-2xl shadow-2xl border-t-4 border-t-primary">
                <div className="mb-8 flex flex-col items-center">
                    <div className="flex justify-center mb-6">
                        {/* RESTAURACIÓN DEL LOGO INTEGRABUS CON FALLBACK ROBUSTO */}
                        <img 
                            src={integrabusLogoUrl || "/images/logo.png"} 
                            alt="Integrabus Logo" 
                            style={{width: '200px', height: 'auto', objectFit: 'contain'}} 
                            onError={(e) => { e.currentTarget.src = "/images/logo.png" }}
                        />
                    </div>
                    <h2 className="text-xl font-bold uppercase tracking-tighter text-primary">Control de Acceso</h2>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Identifíquese para continuar</p>
                </div>

                {loginError && (
                  <Alert variant="destructive" className="mb-6">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Fallo de Acceso</AlertTitle>
                    <AlertDescription className="text-[11px] font-black uppercase leading-tight">
                      {loginError}
                    </AlertDescription>
                  </Alert>
                )}

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-[10px] font-bold uppercase text-slate-500">Correo Electrónico</FormLabel>
                            <FormControl>
                            <Input
                                placeholder="usuario@minabus.cl"
                                {...field}
                                type="email"
                                autoComplete="email"
                                className="h-12 border-2 font-semibold"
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
                            <FormLabel className="text-[10px] font-bold uppercase text-slate-500">Contraseña</FormLabel>
                            <div className="relative">
                            <FormControl>
                                <Input
                                placeholder="••••••••"
                                {...field}
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                className="pr-10 h-12 border-2 font-semibold"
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
                    <Button type="submit" className="w-full h-14 text-lg font-bold uppercase shadow-lg hover:scale-[1.02] transition-transform" disabled={isSubmitting}>
                        {isSubmitting ? (
                        <Loader className="mr-2 h-5 w-5 animate-spin" />
                        ) : "Iniciar Sesión"}
                    </Button>
                    </form>
                </Form>
                
                <div className="mt-8 pt-6 border-t flex flex-col gap-4 text-center">
                    <p className="text-xs text-muted-foreground font-bold uppercase">
                        ¿No tienes una cuenta?{' '}
                        <Link
                        href="/signup"
                        className="font-bold text-primary hover:underline"
                        >
                        Regístrate aquí
                        </Link>
                    </p>
                    <p className="text-xs text-muted-foreground font-bold uppercase">
                        ¿Eres conductor?{' '}
                        <Link
                        href="/checklist"
                        className="font-bold text-primary hover:underline"
                        >
                        Checklist Diario
                        </Link>
                    </p>
                </div>
            </div>
        </div>
      </div>
      <footer className="relative z-10 w-full py-6 text-center text-[9px] font-bold text-white/50 uppercase tracking-[0.4em]">
        INTEGRABUS | SISTEMA DE SEGURIDAD MINABUS @2025
      </footer>
    </div>
  );
}
