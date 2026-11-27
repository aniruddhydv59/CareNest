import { PLATFORM_DISCLOSURES } from '@/constants';
import type { FeatureModuleManifest } from '@/types';

export const insuranceFeatureManifest: FeatureModuleManifest = {
  id: 'insurance',
  label: 'Insurance Guidance & Coverage Workflows',
  routePrefix: '/plans',
  layoutScope: 'citizen',
  approvedPages: [
    'Insurance Plans (Public Catalogue)',
    'Plan Details',
    'Compare Plans',
    'My Insurance Policies',
    'Policy Details',
    'My Insurance Cards',
    'Claims Overview',
    'Claim Details',
  ],
  complianceNotes: [
    PLATFORM_DISCLOSURES.noUnverifiedInsurerPartnership,
    PLATFORM_DISCLOSURES.noOutcomeGuarantee,
    PLATFORM_DISCLOSURES.conditionalCardIssuance,
    PLATFORM_DISCLOSURES.separateVerificationFee,
  ],
  plannedPhase: 'Phase 2 & Phase 4 — Insurance Plans, Policies & Claims',
};
