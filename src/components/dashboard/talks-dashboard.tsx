'use client';
import { useMemo, useState, useEffect } from 'react';
import type { Talk, Driver } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Presentation, Calendar, Users, Percent } from 'lucide-react';
import { isToday, getMonth, getYear } from 'date-fns';
import { WeeklyTalksChart } from '../charlas/WeeklyTalksChart';

interface TalksDashboardProps {
  talks: Talk[];
}

const StatCard = ({ title, value, icon: Icon, colorClass, unit }: { title: string, value: string | number, icon: React.ElementType, colorClass: string, unit?: string }) => (
    <div className="flex items-center space-x-4 rounded-md border p-4 bg-background">
        <div className={`p-3 rounded-full ${colorClass}`}>
            <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}<span className="text-base font-medium">{unit}</span></p>
        </div>
    </div>
);

export function TalksDashboard({ talks }: TalksDashboardProps) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => { setIsClient(true) }, []);

  const stats = useMemo(() => {
    if (!talks || !isClient) {
      return {
        talksToday: 0,
        participantsToday: 0,
        monthlyAverage: '0.0',
      };
    }

    const today = new Date();
    const talksTodayList = talks.filter(talk => isToday(talk.date.toDate()));
    const talksToday = talksTodayList.length;
    const participantsToday = talksTodayList.reduce((acc, talk) => acc + (talk.participants?.length || 0), 0);
    
    const talksByMonth: { [key: string]: number } = {};
    talks.forEach(talk => {
        const talkDate = talk.date.toDate();
        const monthYearKey = `${getYear(talkDate)}-${getMonth(talkDate)}`;
        if (!talksByMonth[monthYearKey]) {
            talksByMonth[monthYearKey] = 0;
        }
        talksByMonth[monthYearKey]++;
    });

    const numberOfMonths = Object.keys(talksByMonth).length;
    const totalTalks = talks.length;
    const monthlyAverage = numberOfMonths > 0 ? (totalTalks / numberOfMonths) : 0;

    return {
      talksToday,
      participantsToday,
      monthlyAverage: monthlyAverage.toFixed(1),
    };
  }, [talks, isClient]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Presentation />
            Resumen de Charlas de Seguridad
        </CardTitle>
        <CardDescription>Estadísticas y tendencias sobre las capacitaciones de seguridad realizadas.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
            <StatCard title="Charlas Realizadas Hoy" value={stats.talksToday} icon={Calendar} colorClass="bg-blue-500" />
            <StatCard title="Participantes Hoy" value={stats.participantsToday} icon={Users} colorClass="bg-green-500" />
            <StatCard title="Promedio Mensual de Charlas" value={stats.monthlyAverage} icon={Percent} colorClass="bg-purple-500" />
        </div>
        <div className="lg:col-span-2">
            <WeeklyTalksChart talks={talks} />
        </div>
      </CardContent>
    </Card>
  );
}
