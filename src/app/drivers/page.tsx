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
  UserCheck,
  AlertCircle 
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

  useEffect(() => {
    const q = query(collection(db, 'drivers'), orderBy('fullName', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: String(doc.id),
        ...doc.data()
      }));
      setDrivers(docs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching drivers:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const selectedDriver = drivers.find(d => d.id === selectedDriverId);

  const handleSuccess = () => {
    setIsDialogOpen(false);
  };

  return (
    <PageShell
      pageTitle="Expediente Maestro de Personal"
      description="Seleccione un operador para visualizar su ficha técnica completa."
      action={
        <Button 
          onClick={() => setIsDialogOpen(true)}
          className="bg-primary hover:bg-primary/90 font-black uppercase text-[10px] tracking-widest h-11 px-6 shadow-lg transition-transform hover:scale-105"
        >
          <UserPlus className="mr-2 h-4 w-4" /> Alta de Conductor
        </Button>
      }
    >
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 pb-20 max-w-5xl mx-auto">
        
        {/* BUSCADOR / SELECTOR PRINCIPAL */}
        <Card className="border-2 border-primary/10 shadow-xl overflow-hidden bg-white">
          <CardHeader className="bg-slate-50/50 border-b p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Search className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl font-black uppercase tracking-tighter">Buscador de Operadores</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Acceso directo a la base de datos de conductores</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            {loading ? (
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">Sincronizando registros...</span>
              </div>
            ) : (
              <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
                <SelectTrigger className="h-16 text-lg font-black uppercase border-2 focus:ring-primary/20 bg-slate-50">
                  <SelectValue placeholder="SELECCIONE UN CONDUCTOR DE LA LISTA..." />
                </SelectTrigger>
                <SelectContent>
                  {drivers.map((d) => (
                    <SelectItem key={d.id} value={d.id} className="font-bold uppercase py-3">
                      {d.fullName} — {d.rut}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {/* VISTA DE FICHA COMPLETA */}
        {selectedDriver ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <DriverDetails driver={selectedDriver} />
          </div>
        ) : !loading && (
          <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-3xl bg-slate-50/50 opacity-60">
            <UserCheck className="h-16 w-16 text-slate-300 mb-4" />
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400">Esperando selección de operador</p>
          </div>
        )}

        {/* DIALOGO DE REGISTRO */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px] border-t-8 border-t-primary rounded-3xl shadow-2xl">
            <DialogHeader>
              <DialogTitle className="text-3xl font-black uppercase tracking-tighter text-primary">Nuevo Registro</DialogTitle>
              <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Ingrese los datos para la creación del expediente digital</DialogDescription>
            </DialogHeader>
            <div className="py-6">
              <DriverForm onSuccess={handleSuccess} onCancel={() => setIsDialogOpen(false)} />
            </div>
          </DialogContent>
        </Dialog>

      </div>
    </PageShell>
  );
}
