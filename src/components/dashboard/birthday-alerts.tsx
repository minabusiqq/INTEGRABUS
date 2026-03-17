'use client';
import React, { useMemo } from 'react';
import type { Driver } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Gift, Calendar } from 'lucide-react';
import { format, isSameDay, addDays, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export function BirthdayAlerts({ drivers }: { drivers: Driver[] }) {
    const birthdayPeople = useMemo(() => {
        if (!drivers || drivers.length === 0) return [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const next15Days = addDays(today, 15);

        return drivers.filter(d => {
            if (!d.birthDate || !d.birthDate.includes('-')) return false;
            try {
                const [year, month, day] = d.birthDate.split('-').map(Number);
                const bDate = new Date(today.getFullYear(), month - 1, day);
                if (bDate < today && !isSameDay(bDate, today)) {
                    bDate.setFullYear(today.getFullYear() + 1);
                }
                return bDate >= today && bDate <= next15Days;
            } catch { return false; }
        }).map(d => {
            const [year, month, day] = d.birthDate!.split('-').map(Number);
            let bday = new Date(today.getFullYear(), month - 1, day);
            if (bday < today && !isSameDay(bday, today)) bday.setFullYear(today.getFullYear() + 1);
            const daysLeft = differenceInDays(bday, today);
            return { ...d, daysLeft, isToday: daysLeft === 0, displayDate: bday };
        }).sort((a, b) => a.daysLeft - b.daysLeft);
    }, [drivers]);

    return (
        <Card className="border shadow-sm flex flex-col h-full min-h-[220px] bg-white overflow-hidden">
            <CardHeader className="p-3 pb-2 border-b bg-muted/5">
                <CardTitle className="flex items-center gap-2 text-[#1A4A8D] text-[11px] font-black uppercase tracking-wider">
                    <Gift className="h-3.5 w-3.5" /> CUMPLEAÑOS (15 DÍAS)
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex flex-col items-center justify-center flex-grow">
                {birthdayPeople.length > 0 ? (
                    <div className="w-full space-y-2">
                        {birthdayPeople.slice(0, 3).map(d => (
                            <div key={d.id} className={cn(
                                "flex items-center justify-between p-2 rounded border text-[10px]",
                                d.isToday ? "bg-pink-50 border-pink-200 animate-pulse" : "bg-muted/30"
                            )}>
                                <div className="flex flex-col max-w-[70%]">
                                    <span className="font-bold uppercase truncate">{d.fullName}</span>
                                    <span className="text-[8px] text-muted-foreground font-black">
                                        {format(d.displayDate, "dd 'de' MMMM", { locale: es }).toUpperCase()}
                                    </span>
                                </div>
                                <Badge className={cn("text-[8px] font-black h-5 px-1.5 shadow-sm", d.isToday ? "bg-pink-600 text-white" : "bg-[#1A4A8D] text-white")}>
                                    {d.isToday ? "¡HOY!" : `FALTAN ${d.daysLeft}D`}
                                </Badge>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center text-center py-4">
                        <Calendar className="h-12 w-12 mb-3 text-slate-200 opacity-50" />
                        <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Sin eventos próximos</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
