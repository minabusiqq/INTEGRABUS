'use client';

import { useState, useMemo, useEffect } from 'react';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Quote } from '@/lib/types';
import { PageShell } from '@/components/page-shell';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Printer, 
  Loader2,
  Pencil,
  RotateCcw,
  TrendingUp,
  Clock,
  XCircle,
  BarChart3,
  DollarSign
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { generatePrintableQuoteHTML } from '@/components/cotizador/printable-quote';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useRouter } from 'next/navigation';
import { useSettings } from '@/firebase/settings-provider';
import { updateQuoteStatus } from '@/lib/quotes';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  Pendiente: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
  Aceptada: 'bg-green-500/10 text-green-500 border-green-200',
  Rechazada: 'bg-red-500/10 text-red-500 border-red-200',
};

const REJECTION_REASONS = ["Precio muy alto", "Tiempo de respuesta", "Competencia", "Presupuesto cancelado", "Otro"];

function StatCard({ title, value, icon: Icon, colorClass }: { title: string, value: string | number, icon: any, colorClass: string }) {
  return (
    <Card className="bg-[#111827] border-slate-800 shadow-xl overflow-hidden group h-full">
      <CardContent className="p-6 flex items-center gap-5">
        <div className={cn("p-4 rounded-xl bg-slate-800/50 transition-transform group-hover:scale-110", colorClass)}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">{title}</p>
          <p className="text-2xl font-black text-white tracking-tighter">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function HistorialClient() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const { minabusLogoUrl } = useSettings();
  const [searchTerm, setSearchTerm] = useState('');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [motivo, setMotivo] = useState('');

  // Redirección de seguridad si no hay usuario
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  const quotesQuery = useMemoFirebase(
    () => (firestore && user ? query(collection(firestore, 'quotes'), orderBy('folio', 'desc')) : null),
    [firestore, user]
  );

  const { data: quotes, isLoading: isDataLoading } = useCollection<Quote>(quotesQuery);

  const stats = useMemo(() => {
    if (!quotes || quotes.length === 0) {
      return { total: 0, pending: 0, accepted: 0, rejected: 0, totalAmount: 0, closureRate: 0 };
    }
    return quotes.reduce((acc, q) => {
      const status = q.status || 'Pendiente';
      acc.total++;
      acc.totalAmount += (Number(q.totalGeneral) || 0);
      if (status === 'Pendiente') acc.pending++;
      if (status === 'Aceptada') acc.accepted++;
      if (status === 'Rechazada') acc.rejected++;
      acc.closureRate = acc.total > 0 ? (acc.accepted / acc.total) * 100 : 0;
      return acc;
    }, { total: 0, pending: 0, accepted: 0, rejected: 0, totalAmount: 0, closureRate: 0 });
  }, [quotes]);

  const chartData = useMemo(() => [
    { name: 'Aceptadas', value: stats.accepted, color: '#10b981' },
    { name: 'Pendientes', value: stats.pending, color: '#0ea5e9' },
    { name: 'Rechazadas', value: stats.rejected, color: '#ef4444' },
  ], [stats]);

  const filteredQuotes = useMemo(() => {
    if (!quotes) return [];
    return quotes.filter(quote => 
      String(quote.folio).includes(searchTerm) ||
      quote.razonSocial?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [quotes, searchTerm]);

  const handleStatusChange = async (id: string, status: Quote['status'], reason?: string) => {
    if (!firestore) return;
    try {
      await updateQuoteStatus(firestore, id, status, reason);
      toast({ title: `Estado actualizado a ${status}` });
      setRejectId(null);
      setMotivo('');
    } catch (e) {
      toast({ variant: 'destructive', title: "Error al actualizar" });
    }
  };

  // El shell se muestra siempre que no estemos cargando el Auth inicial
  return (
    <div className="min-h-screen bg-slate-50">
      <PageShell 
        pageTitle="Dashboard Comercial" 
        description="Gestión Profesional de Cotizaciones y Auditoría de Ventas"
      >
        <div className="space-y-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
          
          {isUserLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* ESTADÍSTICAS RÁPIDAS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Cotizado" value={`$${stats.totalAmount.toLocaleString('es-CL')}`} icon={DollarSign} colorClass="text-blue-500" />
                <StatCard title="Tasa de Cierre" value={`${stats.closureRate.toFixed(1)}%`} icon={TrendingUp} colorClass="text-green-500" />
                <StatCard title="Pendientes" value={stats.pending} icon={Clock} colorClass="text-amber-500" />
                <StatCard title="Rechazadas" value={stats.rejected} icon={XCircle} colorClass="text-red-500" />
              </div>

              {/* GRÁFICOS Y ANALÍTICA */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 bg-[#111827] border-slate-800 shadow-2xl">
                  <CardHeader>
                    <CardTitle className="text-white text-xs font-black uppercase flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" /> Conversión de Negocios
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={50}>
                          {chartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                <Card className="bg-[#111827] border-slate-800 shadow-2xl flex flex-col justify-center items-center p-6 text-center">
                    <XCircle className="h-12 w-12 text-slate-700 mb-4" />
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Motivos de Pérdida</p>
                    <p className="text-slate-600 text-xs mt-2 italic">Análisis de competitividad</p>
                </Card>
              </div>

              {/* TABLA DE GESTIÓN */}
              <Card className="shadow-xl border-primary/10 overflow-hidden">
                <CardHeader className="flex flex-col md:flex-row items-center justify-between border-b bg-white p-6 gap-4">
                  <CardTitle className="text-xl font-black uppercase tracking-tighter">Listado Maestro de Cotizaciones</CardTitle>
                  <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      placeholder="Buscar por folio o empresa..." 
                      className="pl-10 h-12 rounded-xl" 
                      value={searchTerm} 
                      onChange={(e) => setSearchTerm(e.target.value)} 
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-0 bg-white">
                  {isDataLoading ? (
                    <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary h-8 w-8" /></div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-slate-50/50">
                          <TableRow>
                            <TableHead className="font-black text-[10px] uppercase pl-6">Folio</TableHead>
                            <TableHead className="font-black text-[10px] uppercase">Empresa</TableHead>
                            <TableHead className="font-black text-[10px] uppercase">Monto</TableHead>
                            <TableHead className="font-black text-[10px] uppercase">Estado</TableHead>
                            <TableHead className="text-right font-black text-[10px] uppercase pr-6">Acciones</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredQuotes.length > 0 ? filteredQuotes.map((quote) => {
                            const status = quote.status || 'Pendiente';
                            return (
                              <TableRow key={quote.id} className="hover:bg-slate-50/80 transition-colors h-20">
                                <TableCell className="font-black text-red-600 pl-6">#{quote.folio}</TableCell>
                                <TableCell className="font-bold uppercase text-xs">{quote.razonSocial || 'SIN NOMBRE'}</TableCell>
                                <TableCell className="font-black text-primary">${Number(quote.totalGeneral || 0).toLocaleString('es-CL')}</TableCell>
                                <TableCell><Badge variant="outline" className={cn("text-[9px] font-black uppercase px-3", statusColors[status])}>{status}</Badge></TableCell>
                                <TableCell className="text-right pr-6">
                                  <div className="flex justify-end items-center gap-2">
                                    {status === 'Pendiente' ? (
                                      <>
                                        <Button size="sm" className="bg-green-600 text-white font-black text-[10px] uppercase" onClick={() => handleStatusChange(quote.id, 'Aceptada')}>Aceptar</Button>
                                        <Button size="sm" variant="outline" className="border-red-600 text-red-600 font-black text-[10px] uppercase" onClick={() => setRejectId(quote.id)}>Rechazar</Button>
                                      </>
                                    ) : (
                                      <Button size="sm" variant="secondary" className="font-black text-[10px] uppercase flex items-center gap-2" onClick={() => handleStatusChange(quote.id, 'Pendiente')}>
                                        <RotateCcw className="h-3 w-3" /> Revertir
                                      </Button>
                                    )}
                                    <div className="flex gap-1 ml-2 border-l pl-2">
                                      <Button variant="ghost" size="icon" onClick={() => router.push(`/cotizador?id=${quote.id}`)}><Pencil className="h-4 w-4" /></Button>
                                      <Button variant="ghost" size="icon" onClick={() => {
                                          const html = generatePrintableQuoteHTML(quote, minabusLogoUrl);
                                          const win = window.open('', '_blank');
                                          if(win) {
                                              win.document.write(html);
                                              win.document.close();
                                              setTimeout(() => win.print(), 500);
                                          }
                                      }}><Printer className="h-4 w-4" /></Button>
                                    </div>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          }) : (
                            <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">No se encontraron cotizaciones.</TableCell></TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* DIÁLOGO DE RECHAZO */}
        <Dialog open={!!rejectId} onOpenChange={() => setRejectId(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle className="text-red-600 font-black uppercase">Registrar Rechazo</DialogTitle></DialogHeader>
            <div className="py-4 space-y-4">
              <label className="text-[10px] font-black uppercase text-muted-foreground">Motivo del rechazo</label>
              <Select value={motivo} onValueChange={setMotivo}>
                <SelectTrigger className="w-full font-bold h-12"><SelectValue placeholder="Seleccione motivo..." /></SelectTrigger>
                <SelectContent>{REJECTION_REASONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setRejectId(null)}>Cancelar</Button>
              <Button className="bg-red-600 text-white font-black" disabled={!motivo} onClick={() => rejectId && handleStatusChange(rejectId, 'Rechazada', motivo)}>Confirmar Rechazo</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageShell>
    </div>
  );
}
