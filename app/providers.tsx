'use client';

import React from 'react';
import { StoreProvider } from '../src/context/StoreContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return <StoreProvider>{children}</StoreProvider>;
}
