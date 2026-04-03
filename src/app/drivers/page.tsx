'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DriverForm } from '@/components/drivers/DriverForm';
import { DriverTable } from '@/components/drivers/DriverTable';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { PageShell } from '@/components/page-shell';

export default function DriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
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
    setIsFormOpen(true);
  };

  const handleSuccess = () => {
    setIsFormOpen(false);
    setEditingDriver(null);
  };

  return (
    <PageShell
      pageTitle="GESTIÓN DE CONDUCTORES"
      description="Listado maestro de operadores de flota Integrabus"
      action={
        <Button onClick={() => { setEditingDriver(null); setIsFormOpen(true); }}>
          <PlusCircle className="mr-2 h-4 w-4" /> Nuevo Registro
        </Button>
      }
    >
      <div className="space-y-6 px-4 sm:px-6 lg:px-8 pb-20">
        {isFormOpen && (
          <div className="bg-card p-6 rounded-xl border-2 border-primary/20 shadow-lg animate-in fade-in slide-in-from-top-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black uppercase tracking-tight text-primary">
                {editingDriver ? 'Editando Operador' : 'Alta de Nuevo Conductor'}
              </h2>
              <Button variant="ghost" size="sm" onClick={() => { setIsFormOpen(false); setEditingDriver(null); }}>X</Button>
            </div>
            <DriverForm 
              onSuccess={handleSuccess} 
              onCancel={() => { setIsFormOpen(false); setEditingDriver(null); }} 
              initialData={editingDriver}
            />
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="animate-spin h-10 w-10 text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sincronizando con Firestore...</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-xl overflow-hidden border">
            <DriverTable drivers={drivers} onEdit={handleEdit} />
          </div>
        )}
      </div>
    </PageShell>
  );
}
