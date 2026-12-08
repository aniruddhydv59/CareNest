export type PortalRole = 'public' | 'citizen' | 'admin' | 'super_admin';

export type LayoutScope = 'public' | 'auth' | 'citizen' | 'admin' | 'super_admin';

export type FamilyRelationship = 'self' | 'spouse' | 'child' | 'parent' | 'sibling';

export type HospitalSearchMode = 'location_hierarchy' | 'pin_code' | 'hospital_name';

export type HospitalVerificationStatus =
  | 'unverified'
  | 'pending_review'
  | 'verified'
  | 'rejected';

export type SchemeApprovalStatus =
  | 'draft'
  | 'pending_verification'
  | 'owner_approved'
  | 'archived';

export type MemberVerificationStatus =
  | 'not_started'
  | 'payment_pending'
  | 'under_review'
  | 'additional_docs_required'
  | 'verified'
  | 'expired'
  | 'rejected';

export interface AdminAssignmentScope {
  readonly districtCode: string;
  readonly districtName: string;
  readonly schemeId: string;
  readonly schemeCode: string;
}

/**
 * Swasth Bharat Yojna explicitly omits a standalone Citizen Notifications module.
 * Only essential communications tied to core workflows are supported.
 */
export type EssentialCommunicationType = 'otp' | 'payment' | 'security';

export type FeatureModuleId =
  | 'public'
  | 'legal'
  | 'authentication'
  | 'citizen'
  | 'insurance'
  | 'schemes'
  | 'hospitals'
  | 'admin'
  | 'super-admin';

export interface FeatureModuleManifest {
  readonly id: FeatureModuleId;
  readonly label: string;
  readonly routePrefix: string;
  readonly layoutScope: LayoutScope;
  readonly approvedPages: readonly string[];
  readonly complianceNotes: readonly string[];
  readonly plannedPhase: string;
}
