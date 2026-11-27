import { PLATFORM_DISCLOSURES } from '@/constants';
import type { FeatureModuleManifest } from '@/types';

export const authenticationFeatureManifest: FeatureModuleManifest = {
  id: 'authentication',
  label: 'Citizen Authentication',
  routePrefix: '/auth',
  layoutScope: 'auth',
  approvedPages: [
    'Citizen Login',
    'Mobile Number Entry',
    'OTP Verification UI',
    'Citizen Registration',
    'Personal Information',
    'Registration Success / Welcome',
  ],
  complianceNotes: [
    'All mobile entry and OTP interactions are strictly frontend simulations.',
    'OTP communication is one of the three permitted essential communication workflows (OTP, payment, security).',
    PLATFORM_DISCLOSURES.independentPlatform,
  ],
  plannedPhase: 'Phase 3 — Citizen Auth & Core Dashboard (Phase 3.1 & 3.2 Complete)',
};

export { AUTH_COPY } from './data/authCopy';
export type {
  AuthLocaleCopy,
  MobileValidationErrorKey,
  RegistrationValidationErrorKey,
} from './data/authCopy';
export {
  DEMO_AUTH_DELAY_MS,
  DEMO_ERROR_TRIGGER_MOBILE,
  DEMO_INDIAN_STATES,
  DEMO_OTP_CODES,
  MAX_OTP_ATTEMPTS,
  OTP_LENGTH,
  OTP_RESEND_COOLDOWN_SECONDS,
  evaluateSimulatedOtp,
  maskIndianMobile,
} from './data/authSimulation';
export type {
  AuthOtpNavigationState,
  AuthWelcomeNavigationState,
  SimulatedOtpOutcome,
  StateDistrictEntry,
} from './data/authSimulation';
