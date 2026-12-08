import type { FeatureModuleManifest } from '@/types';
import { adminFeatureManifest } from './admin';
import { authenticationFeatureManifest } from './authentication';
import { citizenFeatureManifest } from './citizen';
import { hospitalsFeatureManifest } from './hospitals';
import { insuranceFeatureManifest } from './insurance';
import { legalFeatureManifest } from './legal';
import { publicFeatureManifest } from './public';
import { schemesFeatureManifest } from './schemes';
import { superAdminFeatureManifest } from './super-admin';

/**
 * Authoritative Phase 0 registry of approved Swasth Bharat Yojna feature domains.
 * Citizen Notifications is intentionally excluded per platform business rules.
 */
export const FEATURE_MODULES: readonly FeatureModuleManifest[] = [
  publicFeatureManifest,
  legalFeatureManifest,
  authenticationFeatureManifest,
  citizenFeatureManifest,
  insuranceFeatureManifest,
  schemesFeatureManifest,
  hospitalsFeatureManifest,
  adminFeatureManifest,
  superAdminFeatureManifest,
] as const;

export {
  adminFeatureManifest,
  authenticationFeatureManifest,
  citizenFeatureManifest,
  hospitalsFeatureManifest,
  insuranceFeatureManifest,
  legalFeatureManifest,
  publicFeatureManifest,
  schemesFeatureManifest,
  superAdminFeatureManifest,
};
