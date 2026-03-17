'use client';

import React, { useState } from 'react';
import { collection, query, orderBy, limit } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SystemLogsPage() {
  const firestore = useFirestore();
  const [refreshKey, setRefreshKey] = useState(0);
  
  const logsQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, "system_logs"), orderBy("timestamp", "desc"), limit(50)) : null,
    [firestore, refreshKey]
  );

  const { data: logs, isLoading } = useCollection(logsQuery);

  return (
    <PageShell 
      pageTitle="Diagnóstico de Producción" 
      description="Si algo falla en el Hosting, los errores aparecerán aquí en tiempo real."
      action={
        <Button onClick={() => setRefreshKey(k => k + 1)} variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" /> Actualizar Logs
        </Button>
      }
    >
      <div className="space-y-4 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : logs && logs.length > 0 ? (
          logs.map((log: any) => (
            <Card key={log.id} className={log.level === 'ERROR' ? 'border-red-200 bg-red-50/30' : ''}>
              <CardHeader className="py-3 flex flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-2">
                  <Badge variant={log.level === 'ERROR' ? 'destructive' : 'secondary'}>
                    {log.level}
                  </Badge>
                  <CardTitle className="text-sm font-bold">{log.message}</CardTitle>
                </div>
                <span className="text-[10px] text-muted-foreground uppercase">
                  {log.timestamp?.toDate ? format(log.timestamp.toDate(), "dd MMM, HH:mm:ss", { locale: es }) : 'Justo ahora'}
                </span>
              </CardHeader>
              <CardContent className="py-2">
                <p className="text-[10px] text-blue-600 mb-2 font-mono">{log.url}</p>
                {log.context && (
                  <pre className="text-[9px] bg-black text-green-400 p-3 rounded overflow-x-auto font-mono">
                    {JSON.stringify(log.context, null, 2)}
                  </pre>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-xl">
            <AlertCircle className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <p className="text-muted-foreground text-sm">No se han registrado fallos en producción. El sistema parece estable.</p>
          </div>
        )}
      </div>
    </PageShell>
  );
}
