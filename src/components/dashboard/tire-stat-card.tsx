'use client';

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface TireStatCardProps {
  title: string;
  value: string | number;
  unit: string;
  color: 'blue' | 'yellow' | 'green' | 'purple';
  description?: string;
}

export function TireStatCard({ title, value, unit, color, description }: TireStatCardProps) {

  const colorClasses = {
    blue: 'text-sky-400',
    yellow: 'text-amber-400',
    green: 'text-emerald-400',
    purple: 'text-violet-400',
  }

  const borderClasses = {
    blue: 'border-sky-500',
    yellow: 'border-amber-500',
    green: 'border-emerald-500',
    purple: 'border-violet-500',
  }

  return (
    <Card 
        className={cn(
            "bg-slate-800/50 border-slate-700 text-white rounded-lg p-4 flex flex-col justify-center h-full transition-all duration-300 hover:bg-slate-800",
            borderClasses[color]
        )}
    >
        <p className="text-sm font-medium text-slate-300">{title}</p>
        {description && <p className="text-xs text-slate-400 mt-1">{description}</p>}
        <div className="mt-2">
            <span className={cn("text-4xl font-bold", colorClasses[color])}>{value}</span>
            <span className="text-sm text-slate-400 ml-1">{unit}</span>
        </div>
    </Card>
  );
}
