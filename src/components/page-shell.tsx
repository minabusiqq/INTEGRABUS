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
    <div className={cn('p-4 sm:p-6 lg:p-8 space-y-8', className)} {...props}>
      <div className="w-full">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg">
          <div className="grid flex-1 gap-1">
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
