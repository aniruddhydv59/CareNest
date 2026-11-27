import { createContext, useContext } from 'react';
import { SIMULATION_CONFIG, type SimulationConfig } from '@/data';

export const SimulationContext = createContext<SimulationConfig>(SIMULATION_CONFIG);

/**
 * Accesses the active frontend simulation configuration.
 */
export function useSimulation(): SimulationConfig {
  return useContext(SimulationContext);
}
