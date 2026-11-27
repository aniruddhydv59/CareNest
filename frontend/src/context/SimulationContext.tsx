import type { ReactNode } from 'react';
import { SIMULATION_CONFIG } from '@/data';
import { SimulationContext } from './useSimulation';

export interface SimulationProviderProps {
  readonly children: ReactNode;
}

/**
 * Provides read-only frontend simulation metadata and disclosures across the application.
 */
export function SimulationProvider({ children }: SimulationProviderProps) {
  return (
    <SimulationContext.Provider value={SIMULATION_CONFIG}>
      {children}
    </SimulationContext.Provider>
  );
}
