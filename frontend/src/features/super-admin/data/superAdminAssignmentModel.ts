import type { DemoAdminAccountStatus } from './superAdminModel';

export interface ApprovedDistrictEntry {
  readonly stateCode: string;
  readonly stateLabelEn: string;
  readonly stateLabelHi: string;
  readonly districtCode: string;
  readonly districtLabelEn: string;
  readonly districtLabelHi: string;
}

export interface ApprovedAssignableScheme {
  readonly schemeId: string;
  readonly labelEn: string;
  readonly labelHi: string;
  readonly source: 'demo_admin_scope' | 'owner_approved_registry';
  readonly isDemoRecord: true;
}

export interface AdminAssignmentOverride {
  readonly districtCodes: readonly string[];
  readonly schemeIds: readonly string[];
}

export interface DistrictSchemeCombination {
  readonly key: string;
  readonly stateCode: string;
  readonly stateLabelEn: string;
  readonly stateLabelHi: string;
  readonly districtCode: string;
  readonly districtLabelEn: string;
  readonly districtLabelHi: string;
  readonly schemeId: string;
  readonly schemeLabelEn: string;
  readonly schemeLabelHi: string;
}

export interface EffectiveAdminAssignment {
  readonly adminId: string;
  readonly adminCode: string;
  readonly displayName: string;
  readonly status: DemoAdminAccountStatus;
  readonly districts: readonly ApprovedDistrictEntry[];
  readonly schemes: readonly ApprovedAssignableScheme[];
  readonly combinations: readonly DistrictSchemeCombination[];
  /** True if the Admin has at least one assigned District or Scheme. */
  readonly hasAssignments: boolean;
  /** True only when both >=1 District AND >=1 Scheme are assigned (active District + Scheme scope). */
  readonly hasActiveScopeCoverage: boolean;
}

export interface ConflictingAdminRef {
  readonly adminId: string;
  readonly adminCode: string;
  readonly displayName: string;
  readonly status: DemoAdminAccountStatus;
}

export interface AssignmentConflictDetail {
  readonly combinationKey: string;
  readonly stateLabelEn: string;
  readonly stateLabelHi: string;
  readonly districtCode: string;
  readonly districtLabelEn: string;
  readonly districtLabelHi: string;
  readonly schemeId: string;
  readonly schemeLabelEn: string;
  readonly schemeLabelHi: string;
  readonly conflictingAdmins: readonly ConflictingAdminRef[];
}

export type AssignmentValidationErrorCode =
  | 'admin_not_found'
  | 'admin_inactive'
  | 'invalid_state'
  | 'invalid_district'
  | 'invalid_state_district_pair'
  | 'invalid_scheme'
  | 'duplicate_district'
  | 'duplicate_scheme'
  | 'district_not_assigned'
  | 'scheme_not_assigned';

export type AssignmentMutationResult =
  | {
      readonly ok: true;
      readonly nextOverrides: Readonly<Record<string, AdminAssignmentOverride>>;
      readonly updatedAssignment: EffectiveAdminAssignment;
      readonly overlapsConfirmed: readonly AssignmentConflictDetail[];
    }
  | {
      readonly ok: false;
      readonly error: 'conflict_requires_confirmation';
      readonly conflicts: readonly AssignmentConflictDetail[];
    }
  | {
      readonly ok: false;
      readonly error: AssignmentValidationErrorCode;
    };

export interface DistrictDistributionItem {
  readonly stateCode: string;
  readonly stateLabelEn: string;
  readonly stateLabelHi: string;
  readonly districtCode: string;
  readonly districtLabelEn: string;
  readonly districtLabelHi: string;
  readonly adminCount: number;
  readonly admins: readonly ConflictingAdminRef[];
}

export interface SchemeDistributionItem {
  readonly schemeId: string;
  readonly labelEn: string;
  readonly labelHi: string;
  readonly adminCount: number;
  readonly admins: readonly ConflictingAdminRef[];
}

export interface ResponsibilityMatrixEntry {
  readonly combinationKey: string;
  readonly stateCode: string;
  readonly stateLabelEn: string;
  readonly stateLabelHi: string;
  readonly districtCode: string;
  readonly districtLabelEn: string;
  readonly districtLabelHi: string;
  readonly schemeId: string;
  readonly schemeLabelEn: string;
  readonly schemeLabelHi: string;
  readonly assignedAdmins: readonly ConflictingAdminRef[];
  readonly hasConflict: boolean;
}

export interface PlatformAssignmentOverviewData {
  readonly totalAdmins: number;
  readonly activeAdmins: number;
  readonly inactiveAdmins: number;
  readonly totalAssignedDistricts: number;
  readonly totalAssignedSchemes: number;
  readonly adminsWithAssignments: number;
  readonly adminsWithoutAssignments: number;
  readonly totalActiveCombinations: number;
  readonly overlappingCombinationsCount: number;
  readonly districtDistribution: readonly DistrictDistributionItem[];
  readonly schemeDistribution: readonly SchemeDistributionItem[];
  readonly responsibilityMatrix: readonly ResponsibilityMatrixEntry[];
  readonly effectiveAssignments: readonly EffectiveAdminAssignment[];
}

export interface AssignmentOverviewFilterQuery {
  readonly search: string;
  readonly adminId: string;
  readonly districtCode: string;
  readonly schemeId: string;
  readonly conflictsOnly: boolean;
}
