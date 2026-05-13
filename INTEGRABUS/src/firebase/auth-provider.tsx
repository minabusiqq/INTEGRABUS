'use client';

import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useAuth } from './provider';

interface UserContextState {
  user: User | null;
  isUserLoading: boolean;
}

const UserContext = createContext<UserContextState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const auth = useAuth();
  const [state, setState] = useState<UserContextState>({
    user: null,
    isUserLoading: true,
  });

  useEffect(() => {
    if (!auth) {
      setState({ user: null, isUserLoading: false });
      return;
    }

    const unsub = onAuthStateChanged(auth, user => {
      setState({ user, isUserLoading: false });
    },
    (error) => {
        console.error("Auth state error:", error);
        setState({ user: null, isUserLoading: false });
    });

    return unsub;
  }, [auth]);

  return (
    <UserContext.Provider value={state}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextState => {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser must be used within an AuthProvider');
  }
  return ctx;
};
