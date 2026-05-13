'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useState, useImperativeHandle, forwardRef, useMemo, useCallback } from 'react';
import { Badge } from '../ui/badge';
import type { TireMeasurementData } from '@/lib/types';

export interface TireMeasurementCardRef {
  getData: () => Omit<TireMeasurementData, 'vehicleMileage'> | null;
  reset: () => void;
}

const getBadgeInfo = (value: number): { text: string; className: string } => {
    if (isNaN(value)) return { text: 'Inválido', className: 'bg-gray-400 text-white' };
    if (value <= 6.9) return { text: 'Crítico', className: 'bg-destructive text-destructive-foreground' };
    if (value <= 8.9) return { text: 'Alerta', className: 'bg-yellow-500 text-yellow-900' };
    return { text: 'Óptimo', className: 'bg-green-500 text-green-50' };
}

const GrooveInput = ({ value, setValue, label }: { value: string, setValue: (val: string) => void, label: string }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type="number"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="mm"
        step="0.1"
        min="0"
        max="30"
      />
    </div>
);

export const TireMeasurementCard = forwardRef<TireMeasurementCardRef, { tireLabel: string }>(({
  tireLabel,
}, ref) => {
  const [groove1, setGroove1] = useState('9.0');
  const [groove2, setGroove2] = useState('9.0');
  const [groove3, setGroove3] = useState('9.0');
  const [brand, setBrand] = useState('');
  const [notes, setNotes] = useState('');
  const [recommendations, setRecommendations] = useState('');

  const worstGroove = useMemo(() => {
    const g1 = parseFloat(groove1);
    const g2 = parseFloat(groove2);
    const g3 = parseFloat(groove3);
    return Math.min(
        isNaN(g1) ? Infinity : g1, 
        isNaN(g2) ? Infinity : g2, 
        isNaN(g3) ? Infinity : g3
    );
  }, [groove1, groove2, groove3]);

  const badgeInfo = getBadgeInfo(worstGroove);

  const resetState = useCallback(() => {
    setGroove1('9.0');
    setGroove2('9.0');
    setGroove3('9.0');
    setBrand('');
    setNotes('');
    setRecommendations('');
  }, []);

  useImperativeHandle(ref, () => ({
    getData: () => {
      const g1 = parseFloat(groove1);
      const g2 = parseFloat(groove2);
      const g3 = parseFloat(groove3);

      if (brand === '' || isNaN(g1) || isNaN(g2) || isNaN(g3)) {
        return null;
      }
      return {
        groove1: g1,
        groove2: g2,
        groove3: g3,
        brand,
        notes,
        recommendations,
      };
    },
    reset: resetState,
  }));

  return (
    <Card>
      <CardHeader>
        <div className='flex justify-between items-start'>
            <div>
                <CardTitle>{tireLabel}</CardTitle>
                <CardDescription>Ingresa las mediciones.</CardDescription>
            </div>
            <Badge className={badgeInfo.className}>{badgeInfo.text}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4 rounded-md border p-4">
            <div className="grid grid-cols-3 gap-2">
                <GrooveInput value={groove1} setValue={setGroove1} label="Surco 1" />
                <GrooveInput value={groove2} setValue={setGroove2} label="Surco 2" />
                <GrooveInput value={groove3} setValue={setGroove3} label="Surco 3" />
            </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor={`brand-${tireLabel}`}>Marca</Label>
          <Input id={`brand-${tireLabel}`} placeholder="Ej: Michelin" value={brand} onChange={e => setBrand(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`notes-${tireLabel}`}>Observaciones</Label>
          <Textarea id={`notes-${tireLabel}`} placeholder="Cualquier nota sobre la condición..." value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
         <div className="space-y-2">
          <Label htmlFor={`recommendations-${tireLabel}`}>Recomendaciones / Acciones a Tomar</Label>
          <Textarea id={`recommendations-${tireLabel}`} placeholder="Ej: Programar cambio en 2 semanas." value={recommendations} onChange={e => setRecommendations(e.target.value)} />
        </div>
      </CardContent>
    </Card>
  );
});
TireMeasurementCard.displayName = "TireMeasurementCard";