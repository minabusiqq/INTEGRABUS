'use client';

import React from 'react';
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FuelStatCardProps {
  title: string;
  value: string | number;
  unit: string;
  color: 'blue' | 'yellow';
}

export function FuelStatCard({ title, value, unit, color }: FuelStatCardProps) {
  const colorClasses = { blue: 'text-sky-400', yellow: 'text-amber-400' };
  const borderClasses = { blue: 'border-sky-500', yellow: 'border-amber-500' };

  return (
    <Card className={cn("bg-slate-800/80 border-2 text-white rounded-xl p-5 flex flex-col justify-center transition-all duration-300 hover:scale-[1.02]", borderClasses[color])}>
        <CardTitle className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{title}</CardTitle>
        <div className="mt-2 flex items-baseline gap-1">
            <span className={cn("text-4xl font-black tracking-tighter", colorClasses[color])}>{value}</span>
            <span className="text-xs font-bold text-slate-500 uppercase">{unit}</span>
        </div>
    </Card>
  );
}