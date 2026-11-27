import { PLATFORM_DISCLOSURES } from '@/constants';

export interface SimulationConfig {
  readonly isSimulationMode: true;
  readonly modeLabel: string;
  readonly phaseLabel: string;
  readonly disclaimerText: string;
  readonly simulationBoundaries: readonly string[];
}

/**
 * Clearly identifies the frontend-only simulation environment.
 * Contains zero fabricated real-world insurers, plans, government schemes, or hospital networks.
 */
export const SIMULATION_CONFIG: SimulationConfig = {
  isSimulationMode: true,
  modeLabel: 'Frontend-Only Simulation Mode',
  phaseLabel: 'Phase 3.7 — Account Settings, Logout & Session UI',
  disclaimerText: `${PLATFORM_DISCLOSURES.independentPlatform} All authentication, OTP verification, ₹50 profile verification payment, and application status previews in this client application are local simulations with no live server, gateway, or insurer integration.`,
  simulationBoundaries: [
    'No backend services, server persistence, or external API calls.',
    'OTP and login flows are client-side UI simulations.',
    'The ₹50 Member Profile Verification payment UI is strictly simulated and never processes real funds.',
    'No live insurance underwriting, policy issuance, or claim settlement is performed.',
  ],
};
