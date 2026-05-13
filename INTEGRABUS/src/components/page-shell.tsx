'use client';

import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';
import { Card, CardContent } from './ui/card';

interface PageShellProps extends React.HTMLAttributes<HTMLDivElement> {
  pageTitle: ReactNode;
  description?: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
}

export function PageShell({
  children,
  className,
  pageTitle,
  description,
  action,
  secondaryAction,
  ...props
}: PageShellProps) {
  return (
    <div className={cn('grid items-start gap-8', className)} {...props}>
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-4 rounded-lg border bg-card p-6 text-card-foreground shadow-sm sm:flex-row sm:items-center">
          <div className="grid gap-1">
            <h1 className="font-headline text-2xl md:text-4xl font-bold tracking-tight">
              {pageTitle}
            </h1>
            {description && (
              <p className="text-md text-muted-foreground md:text-lg">
                {description}
              </p>
            )}
          </div>
          <div className="flex w-full shrink-0 flex-col-reverse items-stretch justify-end gap-2 sm:w-auto sm:flex-row sm:items-center">
            {secondaryAction}
            {action && <div className='flex items-center'>{action}</div>}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
