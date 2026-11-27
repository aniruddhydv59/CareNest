import { PLATFORM_DISCLOSURES } from '@/constants';
import type { FeatureModuleManifest } from '@/types';

export const legalFeatureManifest: FeatureModuleManifest = {
  id: 'legal',
  label: 'Legal and Information Pages',
  routePrefix: '/legal',
  layoutScope: 'public',
  approvedPages: [
    'Privacy Policy',
    'Terms and Conditions',
    'Disclaimer',
    'Refund and Cancellation Policy',
    'Data Protection Information',
    'Security Information',
  ],
  complianceNotes: [
    PLATFORM_DISCLOSURES.independentPlatform,
    PLATFORM_DISCLOSURES.separateVerificationFee,
    PLATFORM_DISCLOSURES.verificationDeadline,
    PLATFORM_DISCLOSURES.conditionalCardIssuance,
  ],
  plannedPhase: 'Phase 2 — Public Website & Legal Pages',
};

export {
  DataProtectionPage,
  DisclaimerPage,
  PrivacyPolicyPage,
  RefundCancellationPolicyPage,
  SecurityInformationPage,
  TermsAndConditionsPage,
} from './pages/LegalPages';
