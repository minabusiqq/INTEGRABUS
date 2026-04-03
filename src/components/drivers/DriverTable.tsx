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
import { Pencil, Trash2, User } from 'lucide-react';

interface DriverTableProps {
  drivers: any[];
  onEdit: (driver: any) => void;
  onDelete: (id: string) => void;
}

export function DriverTable({ drivers, onEdit, onDelete }: DriverTableProps) {
  if (drivers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <User className="h-12 w-12 mb-2 opacity-20" />
        <p className="font-bold uppercase text-xs tracking-widest">No hay conductores registrados</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-slate-50">
          <TableRow>
            <TableHead className="font-black text-[10px] uppercase">Nombre Completo</TableHead>
            <TableHead className="font-black text-[10px] uppercase">RUT</TableHead>
            <TableHead className="font-black text-[10px] uppercase">Teléfono</TableHead>
            <TableHead className="font-black text-[10px] uppercase">Licencia</TableHead>
            <TableHead className="text-right font-black text-[10px] uppercase">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {drivers.map((driver) => (
            <TableRow key={driver.id} className="hover:bg-slate-50/50 transition-colors">
              <TableCell className="font-bold uppercase text-xs">{driver.fullName}</TableCell>
              <TableCell className="font-mono text-xs">{driver.rut}</TableCell>
              <TableCell className="text-xs">{driver.phone}</TableCell>
              <TableCell className="text-xs font-semibold text-primary">{driver.licenseNumber}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => onEdit(driver)}
                    className="h-8 w-8 text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => onDelete(driver.id)}
                    className="h-8 w-8 text-red-600 hover:bg-red-50"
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
