'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useMemo } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface FuelStatCardProps {
  title: string;
  value: string | number;
  unit: string;
  color: 'blue' | 'yellow';
}

export function FuelStatCard({ title, value, unit, color }: FuelStatCardProps) {

  const colorClasses = {
    blue: 'text-sky-400',
    yellow: 'text-amber-400',
  }

  const borderClasses = {
    blue: 'border-sky-500',
    yellow: 'border-amber-500'
  }

  return (
    <Card 
        className={cn(
            "bg-slate-800/50 border-slate-700 text-white rounded-lg p-4 flex flex-col justify-center h-full transition-all duration-300 hover:bg-slate-800",
            borderClasses[color]
        )}
    >
        <CardTitle className="text-sm font-medium text-slate-300">{title}</CardTitle>
        <div className="mt-2">
            <span className={cn("text-4xl font-bold", colorClasses[color])}>{value}</span>
            <span className="text-sm text-slate-400 ml-1">{unit}</span>
        </div>
    </Card>
  );
}
