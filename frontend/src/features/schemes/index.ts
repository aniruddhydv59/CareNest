import { PLATFORM_DISCLOSURES } from '@/constants';
import type { FeatureModuleManifest } from '@/types';

export const schemesFeatureManifest: FeatureModuleManifest = {
  id: 'schemes',
  label: 'Insurance and Scheme Applications',
  routePrefix: '/citizen/applications',
  layoutScope: 'citizen',
  approvedPages: [
    'Scheme Catalogue',
    'Scheme Search and Filters',
    'Scheme Eligibility',
    'Scheme Application Start',
    'Select Family Member',
    'Application Form',
    'Document Requirements',
    'Document Upload UI',
    'Application Review',
    'Submission Confirmation',
    'My Applications',
    'Application Details',
    'Application Tracking Timeline',
    'Additional Documents',
    'Correction / Resubmission',
  ],
  complianceNotes: [
    PLATFORM_DISCLOSURES.ownerApprovedSchemesOnly,
    PLATFORM_DISCLOSURES.noGovernmentAffiliation,
    PLATFORM_DISCLOSURES.noOutcomeGuarantee,
  ],
  plannedPhase: 'Phase 4 — Insurance, Scheme Applications & Hospital Finder',
};
