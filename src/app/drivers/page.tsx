'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { addDriver, updateDriver, deleteDriver } from '@/lib/drivers';
import { DriverTable } from '@/components/drivers/DriverTable';
import { DriverForm } from '@/components/drivers/DriverForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Loader2 } from 'lucide-react';

export default function DriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<any | null>(null);

  const fetchDrivers = async () => {
    setIsLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'drivers'));
      const driversList = querySnapshot.docs.map(doc => ({
        id: doc.id,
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
    await addDriver(data);
    setIsFormOpen(false);
    fetchDrivers();
  };

  const handleUpdate = async (data: any) => {
    if (editingDriver) {
      await updateDriver(editingDriver.id, data);
      setEditingDriver(null);
      setIsFormOpen(false);
      fetchDrivers();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Está seguro de eliminar este conductor?")) {
      await deleteDriver(id);
      fetchDrivers();
    }
  };

  const handleEditClick = (driver: any) => {
    setEditingDriver(driver);
    setIsFormOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black uppercase tracking-tighter text-primary">Gestión de Conductores</h1>
        <Button onClick={() => { setEditingDriver(null); setIsFormOpen(true); }} className="font-bold uppercase text-xs">
          <PlusCircle className="mr-2 h-4 w-4" /> Nuevo Conductor
        </Button>
      </div>

      {isFormOpen && (
        <Card className="border-t-4 border-t-primary shadow-lg animate-in fade-in zoom-in-95 duration-200">
          <CardHeader>
            <CardTitle className="text-sm font-black uppercase">{editingDriver ? 'Editar Conductor' : 'Registrar Nuevo Conductor'}</CardTitle>
          </CardHeader>
          <CardContent>
            <DriverForm 
              onSubmit={editingDriver ? handleUpdate : handleCreate} 
              onCancel={() => { setIsFormOpen(false); setEditingDriver(null); }}
              initialData={editingDriver}
            />
          </CardContent>
        </Card>
      )}

      <Card className="shadow-xl">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>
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
