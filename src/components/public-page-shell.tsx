'use client';

import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';
import { Card, CardContent } from './ui/card';

interface PublicPageShellProps extends React.HTMLAttributes<HTMLDivElement> {
  pageTitle: string;
  description?: string;
  action?: ReactNode;
}

export function PublicPageShell({
  children,
  className,
  pageTitle,
  description,
  action,
  ...props
}: PublicPageShellProps) {
  return (
    <div className={cn('container mx-auto p-4 sm:p-6 lg:p-8', className)} {...props}>
      <Card className="mb-8">
        <CardContent className="flex items-end justify-between gap-4 p-6">
          <div className="grid gap-1">
            <h1 className="font-headline text-3xl font-bold tracking-tight md:text-4xl">
              {pageTitle}
            </h1>
            {description && (
              <p className="text-lg text-muted-foreground">{description}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </CardContent>
      </Card>
      {children}
    </div>
  );
}
