'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DriverForm } from '@/components/drivers/DriverForm';
import { DriverTable } from '@/components/drivers/DriverTable';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2, UserPlus } from 'lucide-react';
import { PageShell } from '@/components/page-shell';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export default function DriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<any | null>(null);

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

  const handleEdit = (driver: any) => {
    setEditingDriver(driver);
    setIsDialogOpen(true);
  };

  const handleSuccess = () => {
    setIsDialogOpen(false);
    setEditingDriver(null);
  };

  return (
    <PageShell
      pageTitle="Panel de Operadores"
      description="Gestión profesional de la base de datos de conductores."
      action={
        <Button 
          onClick={() => { setEditingDriver(null); setIsDialogOpen(true); }}
          className="bg-primary hover:bg-primary/90 font-black uppercase text-[10px] tracking-widest h-11 px-6 shadow-md"
        >
          <UserPlus className="mr-2 h-4 w-4" /> Registrar Conductor
        </Button>
      }
    >
      <div className="space-y-6 px-4 sm:px-6 lg:px-8 pb-20">
        
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingDriver(null);
        }}>
          <DialogContent className="sm:max-w-[600px] border-t-4 border-t-primary rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-primary">
                {editingDriver ? 'Actualizar Expediente' : 'Alta de Nuevo Conductor'}
              </DialogTitle>
              <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Complete los campos obligatorios para sincronizar con Firestore
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <DriverForm 
                onSuccess={handleSuccess} 
                onCancel={() => setIsDialogOpen(false)} 
                initialData={editingDriver}
              />
            </div>
          </DialogContent>
        </Dialog>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="animate-spin h-10 w-10 text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sincronizando con la nube...</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
            <DriverTable drivers={drivers} onEdit={handleEdit} />
          </div>
        )}
      </div>
    </PageShell>
  );
}