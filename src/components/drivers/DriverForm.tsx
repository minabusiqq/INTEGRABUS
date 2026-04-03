'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { addDriver, updateDriver } from '@/lib/drivers';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, X, ShieldCheck } from 'lucide-react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DriverFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialData?: any;
}

export function DriverForm({ onSuccess, onCancel, initialData }: DriverFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    rut: '',
    phone: '',
    licenseNumber: '',
    status: 'Disponible'
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        fullName: String(initialData.fullName || ''),
        rut: String(initialData.rut || ''),
        phone: String(initialData.phone || ''),
        licenseNumber: String(initialData.licenseNumber || ''),
        status: String(initialData.status || 'Disponible')
      });
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Blindaje final de tipos
      const datosLimpios = {
        fullName: String(formData.fullName).toUpperCase(),
        rut: String(formData.rut).toUpperCase(),
        phone: String(formData.phone),
        licenseNumber: String(formData.licenseNumber).toUpperCase(),
        status: String(formData.status)
      };

      if (initialData?.id) {
        await updateDriver(initialData.id, datosLimpios);
        toast({ title: 'EXPEDIENTE ACTUALIZADO' });
      } else {
        await addDriver(datosLimpios);
        toast({ title: 'CONDUCTOR REGISTRADO EXITOSAMENTE' });
      }
      onSuccess();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'ERROR DE ESCRITURA', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const labelClass = "text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1.5 block";
  const inputClass = "h-12 border-2 rounded-xl font-bold text-xs focus:border-primary transition-all bg-slate-50/50";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1 md:col-span-2">
          <Label className={labelClass}>Nombre Completo del Operador</Label>
          <Input 
            placeholder="EJ: JUAN ALBERTO PÉREZ SOTO" 
            value={formData.fullName} 
            onChange={e => setFormData({...formData, fullName: e.target.value})} 
            required 
            className={cn(inputClass, "uppercase")}
          />
        </div>
        <div className="space-y-1">
          <Label className={labelClass}>RUT / DNI</Label>
          <Input 
            placeholder="EJ: 12.345.678-9" 
            value={formData.rut} 
            onChange={e => setFormData({...formData, rut: e.target.value})} 
            required 
            className={cn(inputClass, "uppercase")}
          />
        </div>
        <div className="space-y-1">
          <Label className={labelClass}>Teléfono de Contacto</Label>
          <Input 
            placeholder="EJ: +569 1234 5678" 
            value={formData.phone} 
            onChange={e => setFormData({...formData, phone: e.target.value})} 
            required 
            className={inputClass}
          />
        </div>
        <div className="space-y-1">
          <Label className={labelClass}>Clase de Licencia</Label>
          <Select 
            value={formData.licenseNumber} 
            onValueChange={v => setFormData({...formData, licenseNumber: v})}
          >
            <SelectTrigger className={inputClass}>
              <SelectValue placeholder="Seleccionar Clase..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CLASE A2">CLASE A2</SelectItem>
              <SelectItem value="CLASE A3">CLASE A3</SelectItem>
              <SelectItem value="CLASE A5">CLASE A5</SelectItem>
              <SelectItem value="CLASE B">CLASE B</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className={labelClass}>Estado Operativo</Label>
          <Select 
            value={formData.status} 
            onValueChange={v => setFormData({...formData, status: v})}
          >
            <SelectTrigger className={cn(inputClass, "font-black text-primary")}>
              <SelectValue placeholder="Seleccionar Estado..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Disponible">DISPONIBLE</SelectItem>
              <SelectItem value="En Ruta">EN RUTA</SelectItem>
              <SelectItem value="Licencia Médica">LICENCIA MÉDICA</SelectItem>
              <SelectItem value="Vacaciones">VACACIONES</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="flex items-center gap-3 pt-6 border-t">
        <Button type="button" variant="ghost" onClick={onCancel} className="h-12 px-6 font-bold uppercase text-[10px] tracking-widest text-slate-400">
          Cancelar
        </Button>
        <div className="flex-1"></div>
        <Button type="submit" disabled={loading} className="h-12 px-10 font-black uppercase text-[10px] tracking-widest shadow-xl bg-primary hover:scale-[1.02] transition-transform">
          {loading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
          {initialData ? 'Guardar Cambios' : 'Confirmar Registro'}
        </Button>
      </div>
    </form>
  );
}

import { cn } from "@/lib/utils";