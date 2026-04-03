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
import { Pencil, Trash2, User, Phone, Fingerprint, Activity } from 'lucide-react';
import { deleteDriver } from '@/lib/drivers';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface DriverTableProps {
  drivers: any[];
  onEdit: (driver: any) => void;
}

export function DriverTable({ drivers, onEdit }: DriverTableProps) {
  const { toast } = useToast();

  const handleDelete = async (id: string) => {
    if (confirm('¿ESTÁ SEGURO DE ELIMINAR ESTE OPERADOR?')) {
      try {
        await deleteDriver(id);
        toast({ title: 'EXPEDIENTE ELIMINADO' });
      } catch (error: any) {
        toast({ variant: 'destructive', title: 'FALLO AL ELIMINAR', description: error.message });
      }
    }
  };

  if (drivers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-slate-50/20">
        <div className="p-8 rounded-full bg-slate-100 mb-6">
          <User className="h-16 w-16 text-slate-200" />
        </div>
        <p className="font-black uppercase text-[10px] tracking-[0.4em] text-slate-400">Base de datos vacía</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-slate-50/50 border-b">
          <TableRow className="hover:bg-transparent">
            <TableHead className="font-black text-[10px] uppercase tracking-widest pl-8 py-6 text-slate-400">Operador</TableHead>
            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Identidad</TableHead>
            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Acreditación</TableHead>
            <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Estado</TableHead>
            <TableHead className="text-right font-black text-[10px] uppercase tracking-widest pr-8 text-slate-400">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {drivers.map((driver) => (
            <TableRow key={driver.id} className="hover:bg-slate-50/50 transition-colors h-24 border-b border-slate-50">
              <TableCell className="pl-8">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/10 shadow-sm">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-black uppercase text-xs tracking-tight text-slate-900">{driver.fullName}</span>
                    <div className="flex items-center gap-1.5 mt-1 text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      <span className="text-[10px] font-bold">{driver.phone}</span>
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="inline-flex items-center gap-2 bg-slate-100 px-2.5 py-1 rounded-md">
                  <Fingerprint className="h-3 w-3 text-slate-400" />
                  <span className="font-black text-[10px] text-slate-600 uppercase">{driver.rut}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="font-black text-[9px] uppercase px-3 py-1 bg-blue-50 text-blue-700 border-blue-100 shadow-sm">
                  {driver.licenseNumber}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "h-2 w-2 rounded-full",
                    driver.status === 'Disponible' ? "bg-green-500" : "bg-amber-500"
                  )} />
                  <span className="text-[10px] font-black uppercase text-slate-700 tracking-tighter">{driver.status}</span>
                </div>
              </TableCell>
              <TableCell className="text-right pr-8">
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onEdit(driver)}
                    className="h-10 w-10 p-0 border-2 rounded-xl text-primary hover:bg-primary/5 hover:border-primary/20 transition-all shadow-sm"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleDelete(driver.id)}
                    className="h-10 w-10 p-0 border-2 rounded-xl text-destructive hover:bg-destructive/5 hover:border-destructive/20 transition-all shadow-sm"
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