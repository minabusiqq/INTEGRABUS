'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { PageShell } from '@/components/page-shell';
import { DriverDetails } from '@/components/drivers/driver-details';
import { DriverForm } from '@/components/drivers/driver-form';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  UserPlus, 
  Search, 
  Loader2, 
  Users,
  Database
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { deleteDriver } from '@/lib/drivers';
import { useToast } from '@/hooks/use-toast';

export default function DriversPage() {
  const { toast } = useToast();
  const [drivers, setDrivers] = useState<any[]>([]);
  const [selectedDriverId, setSelectedDriverId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [isNewDialogOpen, setIsNewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    setLoading(true);
    const q = query(collection(db, 'drivers'), orderBy('fullName', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: String(doc.id),
        ...doc.data()
      }));
      setDrivers(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [mounted]);

  const selectedDriver = drivers.find(d => d.id === selectedDriverId);

  const handleDelete = async () => {
    if (!selectedDriverId) return;
    try {
      await deleteDriver(selectedDriverId);
      toast({ title: '✅ EXPEDIENTE ELIMINADO' });
      setSelectedDriverId("");
    } catch (e) {
      toast({ variant: 'destructive', title: 'FALLO AL ELIMINAR' });
    }
  };

  if (!mounted) return null;

  return (
    <PageShell
      pageTitle={<>Gestión de <span className="text-primary">Operadores</span></>}
      description="Seleccione un conductor para abrir su expediente digital completo."
      action={
        <Button 
          onClick={() => setIsNewDialogOpen(true)}
          className="bg-primary hover:bg-primary/90 font-bold uppercase text-[10px] tracking-widest h-11 px-6 shadow-xl"
        >
          <UserPlus className="mr-2 h-4 w-4" /> Nuevo Registro
        </Button>
      }
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 pb-24 max-w-6xl mx-auto">
        
        {/* SELECTOR MAESTRO */}
        <Card className="border-none shadow-xl overflow-hidden bg-white ring-1 ring-slate-200">
          <CardHeader className="bg-slate-50/80 border-b p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary text-white rounded-2xl shadow-lg">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold uppercase tracking-tight">Base de Datos de Personal</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase text-slate-400">Total Operadores: {drivers.length}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-10">
            {loading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Sincronizando...</span>
              </div>
            ) : (
              <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
                <SelectTrigger className="h-16 text-lg font-bold uppercase border-2 focus:ring-primary/20 bg-slate-50/50 rounded-xl">
                  <div className="flex items-center gap-4">
                    <Search className="h-5 w-5 text-slate-300" />
                    <SelectValue placeholder="BUSCAR CONDUCTOR POR NOMBRE O RUT..." />
                  </div>
                </SelectTrigger>
                <SelectContent className="max-h-[400px] rounded-xl border-2">
                  {drivers.map((d) => (
                    <SelectItem key={d.id} value={d.id} className="font-bold uppercase py-3 border-b border-slate-50 last:border-0">
                      <div className="flex flex-col">
                        <span className="text-xs">{d.fullName}</span>
                        <span className="text-[9px] text-muted-foreground">{d.rut}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {/* VISTA DE FICHA */}
        {selectedDriver ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <DriverDetails 
              driver={selectedDriver} 
              onEdit={() => setIsEditDialogOpen(true)}
              onDelete={handleDelete}
            />
          </div>
        ) : !loading && (
          <div className="flex flex-col items-center justify-center py-20 border-4 border-dashed rounded-[40px] opacity-30 border-slate-200">
            <Users className="h-16 w-16 text-slate-300 mb-4" />
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400">Seleccione un operador para visualizar</p>
          </div>
        )}

        {/* MODAL NUEVO */}
        <Dialog open={isNewDialogOpen} onOpenChange={setIsNewDialogOpen}>
          <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden rounded-3xl">
            <Card className="border-none">
              <CardHeader className="bg-primary p-8 text-primary-foreground">
                <DialogTitle className="text-2xl font-bold uppercase">Nuevo Operador</DialogTitle>
                <DialogDescription className="text-primary-foreground/70 font-bold uppercase text-[10px]">Registro de Alta en Sistema</DialogDescription>
              </CardHeader>
              <div className="p-8">
                <DriverForm onSuccess={() => setIsNewDialogOpen(false)} onCancel={() => setIsNewDialogOpen(false)} />
              </div>
            </Card>
          </DialogContent>
        </Dialog>

        {/* MODAL EDICION */}
        {selectedDriver && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden rounded-3xl">
              <Card className="border-none">
                <CardHeader className="bg-primary p-8 text-primary-foreground">
                  <DialogTitle className="text-2xl font-bold uppercase">Editar Expediente</DialogTitle>
                  <DialogDescription className="text-primary-foreground/70 font-bold uppercase text-[10px]">Actualización de Datos Maestros</DialogDescription>
                </CardHeader>
                <div className="p-8">
                  <DriverForm 
                    driver={selectedDriver} 
                    onSuccess={() => setIsEditDialogOpen(false)} 
                    onCancel={() => setIsEditDialogOpen(false)} 
                  />
                </div>
              </Card>
            </DialogContent>
          </Dialog>
        )}

      </div>
    </PageShell>
  );
}