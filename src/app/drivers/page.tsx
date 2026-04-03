'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { addDriver, updateDriver, deleteDriver } from '@/lib/drivers';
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

  const fetchDrivers = async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, 'drivers'), orderBy('fullName', 'asc'));
      const querySnapshot = await getDocs(q);
      const driversList = querySnapshot.docs.map(doc => ({
        id: String(doc.id),
        ...doc.data()
      }));
      setDrivers(driversList);
    } catch (error) {
      console.error("Error fetching drivers:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleCreate = async (data: any) => {
    try {
      await addDriver(data);
      toast({ title: "Conductor registrado con éxito" });
      setIsFormOpen(false);
      fetchDrivers();
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error al registrar", description: error.message });
    }
  };

  const handleUpdate = async (data: any) => {
    if (editingDriver) {
      try {
        await updateDriver(editingDriver.id, data);
        toast({ title: "Datos actualizados correctamente" });
        setEditingDriver(null);
        setIsFormOpen(false);
        fetchDrivers();
      } catch (error: any) {
        toast({ variant: "destructive", title: "Error al actualizar", description: error.message });
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Confirmas la eliminación de este conductor?")) {
      try {
        await deleteDriver(id);
        toast({ title: "Conductor eliminado" });
        fetchDrivers();
      } catch (error: any) {
        toast({ variant: "destructive", title: "Error al eliminar", description: error.message });
      }
    }
  };

  const handleEditClick = (driver: any) => {
    setEditingDriver(driver);
    setIsFormOpen(true);
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-primary">Conductores</h1>
          <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest mt-1">Gestión Maestra de Personal</p>
        </div>
        <Button 
          onClick={() => { setEditingDriver(null); setIsFormOpen(true); }} 
          className="h-12 px-6 font-black uppercase text-xs shadow-lg hover:scale-105 transition-transform"
        >
          <PlusCircle className="mr-2 h-5 w-5" /> Nuevo Conductor
        </Button>
      </div>

      {isFormOpen && (
        <Card className="border-t-4 border-t-primary shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle className="text-xs font-black uppercase tracking-widest">
              {editingDriver ? 'Modificar Registro' : 'Nueva Ficha de Operador'}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <DriverForm 
              onSubmit={editingDriver ? handleUpdate : handleCreate} 
              onCancel={() => { setIsFormOpen(false); setEditingDriver(null); }}
              initialData={editingDriver}
            />
          </CardContent>
        </Card>
      )}

      <Card className="shadow-xl overflow-hidden border-none">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <Loader2 className="animate-spin h-12 w-12 text-primary opacity-20" />
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Sincronizando con base de datos...</p>
            </div>
          ) : (
            <DriverTable 
              drivers={drivers} 
              onEdit={handleEditClick} 
              onDelete={handleDelete} 
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
