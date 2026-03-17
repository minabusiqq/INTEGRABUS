
'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import type { MiniDashData } from '@/lib/types';
import {
  Users,
  Truck,
  TrendingUp,
  User,
  Gauge,
  Handshake,
  Shield,
  MapPin,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatItemProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  bgColor: string;
}

function StatItem({ title, value, icon: Icon, color, bgColor }: StatItemProps) {
  return (
    <div className={cn(
        "relative rounded-lg bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
        "border-l-4",
        color
    )}>
      <div className="p-4 flex items-center space-x-4">
        <div className={cn("rounded-full p-3", bgColor)}>
            <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-tighter">{title}</p>
            <p className="text-2xl font-black">{value}</p>
        </div>
      </div>
    </div>
  );
}


function LoadingSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 rounded-lg border p-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-6 w-1/2" />
                    </div>
                </div>
            ))}
        </div>
    )
}

export function MiniDashStats() {
  const firestore = useFirestore();
  const minidashDocRef = useMemoFirebase(
    () => (firestore ? doc(firestore, 'minidash', 'main') : null),
    [firestore]
  );
  const { data, isLoading } = useDoc<MiniDashData>(minidashDocRef);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  const statItems = [
    { title: 'Dotación', value: data?.trabajadores ?? 0, icon: Users, color: 'border-blue-700', bgColor: 'bg-blue-700' },
    { title: 'Accidentes Fatales', value: data?.accidentesFatales ?? 0, icon: Shield, color: 'border-blue-500', bgColor: 'bg-blue-500' },
    { title: 'Tasa Accidentabilidad Anual', value: `${data?.tasaAccidentabilidad ?? 0}%`, icon: TrendingUp, color: 'border-sky-500', bgColor: 'bg-sky-500' },
    { title: 'Dotación de Mujeres', value: `${data?.dotacionMujeres ?? 0}%`, icon: User, color: 'border-sky-400', bgColor: 'bg-sky-400' },
    { title: 'Vehículos Operativos', value: data?.vehiculosOperativos ?? 0, icon: Truck, color: 'border-cyan-400', bgColor: 'bg-cyan-400' },
    { title: 'Kilometraje total', value: data?.kilometrosDia.toLocaleString('es-CL') ?? 0, icon: Gauge, color: 'border-cyan-300', bgColor: 'bg-cyan-300' },
    { title: 'Servicios al Día', value: data?.serviciosDia ?? 0, icon: MapPin, color: 'border-slate-500', bgColor: 'bg-slate-500' },
    { title: 'Clientes Activos', value: data?.clientesActivos ?? 0, icon: Handshake, color: 'border-slate-400', bgColor: 'bg-slate-400' },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statItems.map((item) => (
        <StatItem
          key={item.title}
          title={item.title}
          value={item.value}
          icon={item.icon}
          color={item.color}
          bgColor={item.bgColor}
        />
      ))}
    </div>
  );
}
