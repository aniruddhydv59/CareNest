import { PLATFORM_DISCLOSURES } from '@/constants';
import type { FeatureModuleManifest } from '@/types';

export const publicFeatureManifest: FeatureModuleManifest = {
  id: 'public',
  label: 'Public Website',
  routePrefix: '/',
  layoutScope: 'public',
  approvedPages: [
    'Home',
    'About Us',
    'How It Works',
    'Insurance Plans',
    'Plan Details',
    'Compare Plans',
    'Health Schemes',
    'Scheme Details',
    'Hospital Finder',
    'Hospital Details',
    'Contact Us',
    'FAQs',
  ],
  complianceNotes: [
    PLATFORM_DISCLOSURES.independentPlatform,
    PLATFORM_DISCLOSURES.noGovernmentAffiliation,
    PLATFORM_DISCLOSURES.noUnverifiedInsurerPartnership,
    PLATFORM_DISCLOSURES.noOutcomeGuarantee,
  ],
  plannedPhase: 'Phase 2 — Public Website & Legal Pages',
};

export { AboutPage } from './pages/AboutPage';
export { ComparePlansPage } from './pages/ComparePlansPage';
export { FaqsPage } from './pages/FaqsPage';
export { HealthSchemesPage } from './pages/HealthSchemesPage';
export { HomePage } from './pages/HomePage';
export { HowItWorksPage } from './pages/HowItWorksPage';
export { InsurancePlansPage } from './pages/InsurancePlansPage';
export { PlanDetailsPage } from './pages/PlanDetailsPage';
export { SchemeDetailsPage } from './pages/SchemeDetailsPage';
