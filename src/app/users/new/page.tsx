'use client';

import { UserForm } from '@/components/users/user-form';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';

export default function NewUserPage() {
  const router = useRouter();

  const secondaryActions = (
    <div className='flex items-center gap-2'>
        <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver Atrás
        </Button>
        <Button variant="outline" asChild>
            <Link href="/">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Volver al Panel
            </Link>
        </Button>
    </div>
  );

  return (
    <PageShell
      pageTitle="Agregar Nuevo Usuario"
      description="Completa el formulario para registrar un nuevo usuario en el sistema. Los nuevos usuarios tendrán rol de 'administrador'."
      secondaryAction={secondaryActions}
    >
      <UserForm />
    </PageShell>
  );
}
