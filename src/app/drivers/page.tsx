'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, orderBy, query, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { deleteDriver } from '@/lib/drivers';
import { DriverTable } from '@/components/drivers/DriverTable';
import { DriverForm } from '@/components/drivers/DriverForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Loader2, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function DriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<any | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, 'drivers'), orderBy('fullName', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: String(doc.id),
        ...doc.data()
      }));
      setDrivers(list);
      setIsLoading(false);
    }, (error) => {
      console.error("Error en tiempo real:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de eliminar este registro?")) {
      try {
        await deleteDriver(id);
        toast({ title: "CONDUCTOR ELIMINADO" });
      } catch (error: any) {
        toast({ variant: "destructive", title: "ERROR AL ELIMINAR", description: error.message });
      }
    }
  };

  const handleEdit = (driver: any) => {
    setEditingDriver(driver);
    setIsFormOpen(true);
  };

  const handleSuccess = () => {
    setIsFormOpen(false);
    setEditingDriver(null);
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 pb-24">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-primary">Conductores</h1>
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Archivo Maestro de Personal</p>
        </div>
        <Button 
          onClick={() => { setEditingDriver(null); setIsFormOpen(true); }} 
          className="h-12 px-6 font-black uppercase text-xs shadow-lg"
        >
          <PlusCircle className="mr-2 h-5 w-5" /> Nuevo Registro
        </Button>
      </div>

      {isFormOpen && (
        <Card className="border-t-4 border-t-primary shadow-2xl animate-in fade-in slide-in-from-top-4">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle className="text-xs font-black uppercase tracking-widest flex justify-between">
              {editingDriver ? 'Editando Operador' : 'Alta de Nuevo Conductor'}
              <Button variant="ghost" size="sm" onClick={() => setIsFormOpen(false)} className="h-6 w-6 p-0">X</Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <DriverForm 
              onSuccess={handleSuccess} 
              onCancel={() => { setIsFormOpen(false); setEditingDriver(null); }}
              initialData={editingDriver}
            />
          </CardContent>
        </Card>
      )}

      <Card className="shadow-xl overflow-hidden border-none bg-white">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <Loader2 className="animate-spin h-12 w-12 text-primary opacity-20" />
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Sincronizando con Firestore...</p>
            </div>
          ) : (
            <DriverTable 
              drivers={drivers} 
              onEdit={handleEdit} 
              onDelete={handleDelete} 
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
