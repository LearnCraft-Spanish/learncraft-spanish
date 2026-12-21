import type { TempIdContextType } from '@application/coordinators/contexts/TempIdContext';
import TempIdContext from '@application/coordinators/contexts/TempIdContext';
import { use } from 'react';

export function useTempId(): TempIdContextType {
  const context = use(TempIdContext);
  if (!context) {
    throw new Error('useTempId must be used within a TempIdContextProvider');
  }
  return context;
}
