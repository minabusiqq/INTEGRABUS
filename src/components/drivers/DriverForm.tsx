'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, Save, X } from 'lucide-react';

interface DriverFormProps {
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
  initialData?: any;
}

export function DriverForm({ onSubmit, onCancel, initialData }: DriverFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    rut: '',
    phone: '',
    licenseNumber: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        fullName: initialData.fullName || '',
        rut: initialData.rut || '',
        phone: initialData.phone || '',
        licenseNumber: initialData.licenseNumber || ''
      });
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label className="text-[10px] font-black uppercase text-slate-500">Nombre Completo</Label>
        <Input 
          required
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          className="font-bold border-2"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-black uppercase text-slate-500">RUT</Label>
        <Input 
          required
          value={formData.rut}
          onChange={(e) => setFormData({ ...formData, rut: e.target.value })}
          className="font-bold border-2"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-black uppercase text-slate-500">Teléfono</Label>
        <Input 
          required
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="font-bold border-2"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-black uppercase text-slate-500">Nº de Licencia</Label>
        <Input 
          required
          value={formData.licenseNumber}
          onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
          className="font-bold border-2"
        />
      </div>
      <div className="md:col-span-2 flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} className="font-bold uppercase text-xs">
          <X className="mr-2 h-4 w-4" /> Cancelar
        </Button>
        <Button type="submit" disabled={loading} className="font-black uppercase text-xs px-8 shadow-lg">
          {loading ? <Loader2 className="animate-spin h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
          Guardar Conductor
        </Button>
      </div>
    </form>
  );
}
