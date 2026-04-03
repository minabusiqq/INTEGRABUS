'use client';

/**
 * 🏠 CONSOLA MAESTRA DE CONDUCTORES V4.0
 * REGLA DE ORO: Sincronización absoluta y blindaje de hidratación.
 */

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
  Database,
  ArrowRight
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export default function DriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [selectedDriverId, setSelectedDriverId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Prevenir errores de hidratación asegurando que el render sea solo en cliente
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    setLoading(true);
    try {
      const q = query(collection(db, 'drivers'), orderBy('fullName', 'asc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs.map(doc => ({
          id: String(doc.id),
          ...doc.data()
        }));
        setDrivers(docs);
        setLoading(false);
      }, (error) => {
        console.error("Error en conexión Firestore:", error);
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (e) {
      console.error("Error al inicializar consulta:", e);
      setLoading(false);
    }
  }, [mounted]);

  const selectedDriver = drivers.find(d => d.id === selectedDriverId);

  if (!mounted) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <PageShell
      pageTitle={<>Gestión de <span className="text-primary">Operadores</span></>}
      description="Seleccione un conductor para abrir su expediente digital completo."
      action={
        <Button 
          onClick={() => setIsDialogOpen(true)}
          className="bg-primary hover:bg-primary/90 font-black uppercase text-[10px] tracking-widest h-11 px-6 shadow-xl transition-all hover:scale-105 active:scale-95"
        >
          <UserPlus className="mr-2 h-4 w-4" /> Nuevo Registro
        </Button>
      }
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 pb-24 max-w-6xl mx-auto">
        
        {/* SELECTOR MAESTRO PROFESIONAL */}
        <Card className="border-none shadow-2xl overflow-hidden bg-white ring-1 ring-slate-200">
          <CardHeader className="bg-slate-50/80 border-b p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary text-white rounded-2xl shadow-lg shadow-primary/20">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tighter">Base de Datos de Personal</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Operadores: {drivers.length}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black uppercase text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                Sincronizado
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-10">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-4 py-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Accediendo a la nube...</span>
              </div>
            ) : (
              <div className="relative group">
                <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
                  <SelectTrigger className="h-20 text-lg font-black uppercase border-4 border-slate-100 focus:ring-primary/20 bg-slate-50/50 rounded-2xl transition-all group-hover:border-primary/20">
                    <div className="flex items-center gap-4">
                      <Search className="h-6 w-6 text-slate-300" />
                      <SelectValue placeholder="BUSCAR CONDUCTOR POR NOMBRE O RUT..." />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="max-h-[400px] rounded-2xl border-2 shadow-2xl">
                    {drivers.length > 0 ? (
                      drivers.map((d) => (
                        <SelectItem key={d.id} value={d.id} className="font-bold uppercase py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50">
                          <div className="flex flex-col">
                            <span className="text-sm font-black">{d.fullName}</span>
                            <span className="text-[10px] text-muted-foreground tracking-widest">{d.rut}</span>
                          </div>
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-10 text-center">
                        <p className="text-sm font-bold text-slate-400">No hay registros encontrados</p>
                      </div>
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* VISTA DE FICHA COMPLETA SIN FRAGMENTOS */}
        {selectedDriver ? (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <DriverDetails driver={selectedDriver} />
          </div>
        ) : !loading && (
          <div className="flex flex-col items-center justify-center py-24 border-4 border-dashed rounded-[40px] bg-slate-50/30 opacity-40 border-slate-200">
            <div className="p-8 rounded-full bg-slate-100 mb-6">
              <Users className="h-20 w-20 text-slate-300" />
            </div>
            <p className="text-[12px] font-black uppercase tracking-[0.5em] text-slate-400 text-center">
              Seleccione un operador<br/>para visualizar su expediente
            </p>
          </div>
        )}

        {/* REGISTRO EN DIÁLOGO FLOTANTE */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[700px] p-0 border-none bg-transparent shadow-none overflow-visible">
            <Card className="border-t-8 border-t-primary rounded-[32px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] overflow-hidden">
              <CardHeader className="bg-white p-8 pb-4">
                <DialogTitle className="text-4xl font-black uppercase tracking-tighter text-primary">Alta Operativa</DialogTitle>
                <DialogDescription className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Nuevo registro en el sistema maestro de personal</DialogDescription>
              </CardHeader>
              <div className="p-8 pt-0 bg-white">
                <DriverForm 
                  onSuccess={() => setIsDialogOpen(false)} 
                  onCancel={() => setIsDialogOpen(false)} 
                />
              </div>
            </Card>
          </DialogContent>
        </Dialog>

      </div>
    </PageShell>
  );
}
