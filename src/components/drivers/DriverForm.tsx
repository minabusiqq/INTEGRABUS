'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, Save, X } from 'lucide-react';
import { addDriver, updateDriver } from '@/lib/drivers';
import { useToast } from '@/hooks/use-toast';

interface DriverFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialData?: any;
}

export function DriverForm({ onSuccess, onCancel, initialData }: DriverFormProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    fullName: '',
    rut: '',
    phone: '',
    licenseNumber: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        fullName: String(initialData.fullName || ''),
        rut: String(initialData.rut || ''),
        phone: String(initialData.phone || ''),
        licenseNumber: String(initialData.licenseNumber || '')
      });
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData?.id) {
        await updateDriver(initialData.id, formData);
        toast({ title: "ACTUALIZACIÓN EXITOSA" });
      } else {
        await addDriver(formData);
        toast({ title: "CONDUCTOR REGISTRADO" });
      }
      onSuccess();
    } catch (error: any) {
      toast({ variant: "destructive", title: "FALLO DE ESCRITURA", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "h-12 border-2 font-bold uppercase text-xs focus:border-primary transition-all";
  const labelClass = "text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1">
          <Label className={labelClass}>Nombre Completo</Label>
          <Input 
            required
            placeholder="EJ: JUAN PÉREZ"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="space-y-1">
          <Label className={labelClass}>RUT</Label>
          <Input 
            required
            placeholder="EJ: 12.345.678-9"
            value={formData.rut}
            onChange={(e) => setFormData({ ...formData, rut: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="space-y-1">
          <Label className={labelClass}>Teléfono Móvil</Label>
          <Input 
            required
            placeholder="EJ: +569 1234 5678"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="space-y-1">
          <Label className={labelClass}>Clase Licencia</Label>
          <Input 
            required
            placeholder="EJ: CLASE A2"
            value={formData.licenseNumber}
            onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} className="h-12 px-8 font-black uppercase text-[10px] tracking-widest border-2">
          <X className="mr-2 h-4 w-4" /> Cancelar
        </Button>
        <Button type="submit" disabled={loading} className="h-12 px-10 font-black uppercase text-[10px] tracking-widest shadow-xl bg-primary">
          {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="mr-2 h-4 w-4" />}
          {initialData ? 'Actualizar Ficha' : 'Guardar en Firestore'}
        </Button>
      </div>
    </form>
  );
}
