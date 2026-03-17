'use client';

import { useState, useEffect, type ReactNode } from 'react';

/**
 * A wrapper component that ensures its children are only rendered on the client-side.
 * This is useful for preventing SSR-related hydration errors with components that
 * generate random IDs or rely on browser-specific APIs.
 */
export function ClientOnly({ children }: { children: ReactNode }) {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return null;
  }

  return <>{children}</>;
}
