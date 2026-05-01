'use client';

import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2, Loader2, ShieldAlert } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteUserProfile } from '@/lib/users';
import { useToast } from '@/hooks/use-toast';

export default function UsersPage() {
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [accessPassword, setAccessPassword] = useState('');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  
  const usersQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'userProfiles') : null),
    [firestore]
  );
  
  const { data: users, isLoading } = useCollection<UserProfile>(usersQuery);

  const handleAddUserClick = () => {
    setIsPasswordDialogOpen(true);
    setAccessPassword('');
  };

  const handlePasswordSubmit = () => {
    if (accessPassword === 'Mb2026!!!@@@') {
      setIsPasswordDialogOpen(false);
      router.push('/users/new');
    } else {
      toast({
        variant: 'destructive',
        title: 'Contraseña Incorrecta',
        description: 'No tiene permisos para agregar usuarios.',
      });
    }
  };

  const handleDeleteUser = async (uid: string) => {
    if (!firestore) return;
    setIsDeleting(uid);
    try {
      await deleteUserProfile(firestore, uid);
      toast({
        title: 'Usuario Eliminado',
        description: 'El perfil de usuario ha sido removido del sistema.',
      });
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Error al eliminar',
        description: 'No se pudo eliminar el perfil de usuario.',
      });
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <PageShell
      pageTitle="Gestión de Usuarios"
      description="Administra los usuarios que tienen acceso al sistema."
      action={
        <Button onClick={handleAddUserClick}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Agregar Usuario
        </Button>
      }
    >
      {isLoading ? (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Rol</TableHead>
                        <TableHead>Fecha de Creación</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {[...Array(3)].map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
      ) : (
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Fecha de Creación</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users && users.length > 0 ? (
                users.map(user => (
                  <TableRow key={user.uid}>
                    <TableCell className="font-medium whitespace-nowrap">{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className='whitespace-nowrap'>
                      {user.createdAt?.toDate ? format(user.createdAt.toDate(), 'dd MMMM, yyyy', { locale: es }) : 'N/A'}
                    </TableCell>
                    <TableCell className="text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80">
                            {isDeleting === user.uid ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar acceso de usuario?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción eliminará el perfil de <strong>{user.email}</strong> de la base de datos de gestión. El usuario ya no aparecerá en esta lista.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeleteUser(user.uid)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Eliminar Ahora
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No hay usuarios registrados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* DIÁLOGO DE CONTRASEÑA PARA AGREGAR USUARIO */}
      <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-primary" />
              Verificación de Seguridad
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <Label htmlFor="password">Contraseña de Administrador</Label>
            <Input 
              id="password"
              type="password"
              placeholder="••••••••"
              value={accessPassword}
              onChange={(e) => setAccessPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handlePasswordSubmit()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPasswordDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handlePasswordSubmit}>Acceder al Formulario</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
