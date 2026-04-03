'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, User, Phone, Fingerprint } from 'lucide-react';
import { deleteDriver } from '@/lib/drivers';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

interface DriverTableProps {
  drivers: any[];
  onEdit: (driver: any) => void;
}

export function DriverTable({ drivers, onEdit }: DriverTableProps) {
  const { toast } = useToast();

  const handleDelete = async (id: string) => {
    if (confirm('¿ESTÁ SEGURO DE ELIMINAR ESTE REGISTRO?')) {
      try {
        await deleteDriver(id);
        toast({ title: 'CONDUCTOR ELIMINADO' });
      } catch (error: any) {
        toast({ variant: 'destructive', title: 'FALLO AL ELIMINAR', description: error.message });
      }
    }
  };

  if (drivers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-slate-50/50">
        <div className="p-6 rounded-full bg-slate-100 mb-4">
          <User className="h-12 w-12 text-slate-300" />
        </div>
        <p className="font-black uppercase text-[10px] tracking-[0.3em] text-slate-400">Sin registros en la colección "drivers"</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-slate-50/80 border-b-2">
          <TableRow>
            <TableHead className="font-black text-[10px] uppercase tracking-widest pl-6 py-5 text-slate-500">Operador</TableHead>
            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">RUT / Identidad</TableHead>
            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Licencia</TableHead>
            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Contacto</TableHead>
            <TableHead className="text-right font-black text-[10px] uppercase tracking-widest pr-6 text-slate-500">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {drivers.map((driver) => (
            <TableRow key={driver.id} className="hover:bg-slate-50/80 transition-colors border-b h-20">
              <TableCell className="font-black uppercase text-xs pl-6 text-primary flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                {driver.fullName}
              </TableCell>
              <TableCell className="font-bold text-[11px] text-slate-600">
                <div className="flex items-center gap-2">
                  <Fingerprint className="h-3 w-3 opacity-30" />
                  {driver.rut}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="font-black text-[9px] uppercase px-3 py-1 bg-blue-50 text-blue-700 border-blue-100">
                  {driver.licenseNumber}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Phone className="h-3 w-3 text-green-600" />
                  {driver.phone}
                </div>
              </TableCell>
              <TableCell className="text-right pr-6">
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onEdit(driver)}
                    className="h-9 w-9 p-0 border-2 border-slate-200 text-blue-600 hover:bg-blue-50 hover:border-blue-200"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleDelete(driver.id)}
                    className="h-9 w-9 p-0 border-2 border-slate-200 text-red-600 hover:bg-red-50 hover:border-red-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
