import { PLATFORM_DISCLOSURES } from '@/constants';
import type { FeatureModuleManifest } from '@/types';

export const hospitalsFeatureManifest: FeatureModuleManifest = {
  id: 'hospitals',
  label: 'Hospital Finder',
  routePrefix: '/hospitals',
  layoutScope: 'public',
  approvedPages: [
    'Hospital Search',
    'Search Results',
    'Hospital Details',
    'My Preferred Hospitals',
    'Request Hospital Addition',
  ],
  complianceNotes: [
    'Search supports State -> District -> 6-digit PIN Code and direct hospital-name search.',
    PLATFORM_DISCLOSURES.verifiedHospitalsOnly,
    'Never automatically label any listed hospital as cashless or insurer-network.',
  ],
  plannedPhase: 'Phase 4.4 — My Preferred Hospitals Complete (Phase 4.5 Remaining)',
};

export { HospitalCard } from './components/HospitalCard';
export type { HospitalCardProps } from './components/HospitalCard';
export { HospitalDetailsPage } from './pages/HospitalDetailsPage';
export type { HospitalDetailsPageProps } from './pages/HospitalDetailsPage';
export { HospitalFinderPage } from './pages/HospitalFinderPage';
export type { HospitalFinderPageProps } from './pages/HospitalFinderPage';
export { PreferredHospitalsPage } from './pages/PreferredHospitalsPage';
export type { PreferredHospitalsPageProps } from './pages/PreferredHospitalsPage';
export {
  PREFERRED_HOSPITALS_STORAGE_KEY,
  clearPreferredHospitalIds,
  loadVerifiedPreferredHospitals,
  removePreferredHospital,
  savePreferredHospital,
} from './data/preferredHospitals';
export type {
  PreferredHospitalsLoadResult,
  PreferredHospitalsMutationResult,
  PreferredHospitalsStorageError,
  PreferredHospitalsStorageLike,
} from './data/preferredHospitals';
export { usePreferredHospitals } from './data/usePreferredHospitals';
export type {
  PreferredHospitalFeedback,
  UsePreferredHospitalsResult,
} from './data/usePreferredHospitals';
export {
  buildGoogleMapsDirectionsUrl,
  buildOpenStreetMapEmbedUrl,
  buildSafeTelHref,
  resolvePublicHospitalDetails,
} from './data/hospitalDetails';
export type { HospitalDetailsResolution } from './data/hospitalDetails';
export {
  INITIAL_HOSPITAL_SEARCH_FILTERS,
  applyHospitalStateFilterChange,
  getAvailableHospitalStates,
  getDistrictsForHospitalState,
  hasActiveHospitalFilters,
  resetHospitalSearchFilters,
  searchPublicHospitals,
  validateHospitalPinFilter,
} from './data/hospitalSearch';
export type {
  HospitalFilterOption,
  HospitalPinFilterValidation,
  HospitalSearchFilters,
  HospitalSearchResult,
  HospitalSearchViewState,
} from './data/hospitalSearch';

export type {
  Hospital,
  HospitalDistrictPinReference,
  HospitalLocationReference,
  HospitalRecordKind,
  HospitalVerificationStatus,
  HospitalVerifiedDetails,
} from './data/hospitalModel';
export {
  DEMO_HOSPITAL_FIXTURES,
  DEMO_HOSPITAL_LOCATIONS,
  PUBLIC_VERIFIED_HOSPITALS_SOURCE,
} from './data/mockHospitals';
export {
  filterDemoHospitalFixtures,
  filterPublicVerifiedHospitals,
  formatHospitalOptionalField,
  getPublicHospitalById,
  hasValidHospitalCoordinates,
  isDemoHospitalFixture,
  isValidPinCode,
  isVerifiedHospital,
  validateHospitalLocationConsistency,
  validateHospitalRecord,
} from './data/hospitalValidation';
export type {
  HospitalLocationValidationError,
  HospitalLocationValidationResult,
  HospitalRecordValidationError,
  HospitalRecordValidationResult,
} from './data/hospitalValidation';
export { HOSPITAL_COPY } from './data/hospitalCopy';
export type { HospitalLocaleCopy } from './data/hospitalCopy';
