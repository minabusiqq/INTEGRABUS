'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { deleteAllData } from '@/lib/system';
import { Loader, RefreshCw } from 'lucide-react';
import { SidebarMenuButton } from '../ui/sidebar';
import { useRouter } from 'next/navigation';

export function SelfDestruct() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();

  const handleDestruction = async () => {
    if (password !== 'MINABUS') {
      toast({
        variant: 'destructive',
        title: 'Contraseña Incorrecta',
        description: 'La operación ha sido abortada.',
      });
      return;
    }

    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Error de Sistema',
        description: 'No se pudo conectar a la base de datos.',
      });
      return;
    }

    setIsLoading(true);
    toast({
      title: 'Iniciando actualización del sistema...',
      description: 'Este proceso es irreversible y puede tardar varios minutos. No cierres esta ventana.',
    });

    try {
      await deleteAllData(firestore);
      toast({
        title: 'Sistema Reiniciado',
        description: 'Todos los datos han sido borrados. La aplicación se recargará.',
      });
      
      // Reload the application to reset state after cleaning DB
      setTimeout(() => {
          window.location.reload();
      }, 2000);

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error en la Actualización',
        description: error.message || 'No se pudieron reiniciar todos los datos.',
      });
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <SidebarMenuButton className="w-full justify-start">
          <RefreshCw />
          Actualizar Sistema
        </SidebarMenuButton>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Actualizar Sistema a Versión 2.0</DialogTitle>
          <DialogDescription>
             EL SISTEMA SE ACTUALIZARA A SU ULTIMA VERSION 
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-4">
            <Label htmlFor="password">Contraseña de Confirmación:</Label>
            <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Introduzca 'MINABUS' para confirmar"
                autoComplete="off"
            />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setPassword(''); setOpen(false); }}>Cancelar</Button>
          <Button
            onClick={handleDestruction}
            disabled={isLoading || password !== 'MINABUS'}
            className="bg-destructive hover:bg-destructive/80"
          >
            {isLoading && <Loader className="mr-2 h-4 w-4 animate-spin" />}
            Reiniciar Sistema Ahora
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
