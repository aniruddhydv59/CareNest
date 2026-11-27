import { getOwnerApprovedSchemes } from '../../../data/mockSchemes';
import {
  DEMO_INDIAN_STATES,
  type StateDistrictEntry,
} from '../../authentication/data/authSimulation';
import type {
  AdminAssignmentOverride,
  ApprovedAssignableScheme,
  ApprovedDistrictEntry,
  AssignmentConflictDetail,
  AssignmentMutationResult,
  AssignmentOverviewFilterQuery,
  ConflictingAdminRef,
  DistrictDistributionItem,
  DistrictSchemeCombination,
  EffectiveAdminAssignment,
  PlatformAssignmentOverviewData,
  ResponsibilityMatrixEntry,
  SchemeDistributionItem,
} from './superAdminAssignmentModel';
import type { DemoAdminAccountStatus, DemoAdminDirectoryRecord } from './superAdminModel';
import { applyAdminStatusOverrides } from './superAdminUtils';

export const DEFAULT_ASSIGNMENT_OVERVIEW_FILTER: AssignmentOverviewFilterQuery = {
  search: '',
  adminId: 'all',
  districtCode: 'all',
  schemeId: 'all',
  conflictsOnly: false,
};

/**
 * Returns the approved State -> District hierarchy directly from CareNest's shared reference dataset.
 */
export function getApprovedStatesAndDistricts(): readonly StateDistrictEntry[] {
  return DEMO_INDIAN_STATES;
}

/**
 * Flattens all approved districts from `DEMO_INDIAN_STATES`.
 */
export function getAllApprovedDistricts(): readonly ApprovedDistrictEntry[] {
  const result: ApprovedDistrictEntry[] = [];
  for (const state of DEMO_INDIAN_STATES) {
    for (const district of state.districts) {
      result.push({
        stateCode: state.code,
        stateLabelEn: state.labelEn,
        stateLabelHi: state.labelHi,
        districtCode: district.code,
        districtLabelEn: district.labelEn,
        districtLabelHi: district.labelHi,
      });
    }
  }
  return result;
}

/**
 * Looks up an approved District by its canonical district code (e.g. `DL-NEW`).
 */
export function findApprovedDistrictByCode(
  districtCode: string | undefined,
): ApprovedDistrictEntry | undefined {
  const normalized = districtCode?.trim().toUpperCase() ?? '';
  if (!normalized) {
    return undefined;
  }
  return getAllApprovedDistricts().find((d) => d.districtCode.toUpperCase() === normalized);
}

/**
 * Looks up an approved District by State and District display names (used to resolve baseline mock records).
 */
export function findApprovedDistrictByNames(
  stateName: string,
  districtName: string,
): ApprovedDistrictEntry | undefined {
  const normState = stateName.trim().toLowerCase();
  const normDistrict = districtName.trim().toLowerCase();
  return getAllApprovedDistricts().find(
    (d) =>
      d.stateLabelEn.toLowerCase() === normState &&
      d.districtLabelEn.toLowerCase() === normDistrict,
  );
}

/**
 * Builds the approved assignable Scheme catalog without inventing scheme names or rules:
 * 1. Existing demo Admin scheme IDs/labels already present in the directory dataset (preserving Phase 5.2-5.5 compatibility).
 * 2. Owner-approved schemes strictly filtered via `getOwnerApprovedSchemes()` (excluding draft/pending records).
 */
export function getApprovedAssignableSchemes(
  admins: readonly DemoAdminDirectoryRecord[],
): readonly ApprovedAssignableScheme[] {
  const byId = new Map<string, ApprovedAssignableScheme>();

  for (const admin of admins) {
    for (const schemeId of admin.assignedSchemeIds) {
      if (!byId.has(schemeId)) {
        const bilingual = admin.assignedSchemeLabels[schemeId];
        byId.set(schemeId, {
          schemeId,
          labelEn: bilingual?.en ?? schemeId,
          labelHi: bilingual?.hi ?? bilingual?.en ?? schemeId,
          source: 'demo_admin_scope',
          isDemoRecord: true,
        });
      }
    }
  }

  for (const scheme of getOwnerApprovedSchemes()) {
    if (!byId.has(scheme.code)) {
      byId.set(scheme.code, {
        schemeId: scheme.code,
        labelEn: scheme.name,
        labelHi: scheme.name,
        source: 'owner_approved_registry',
        isDemoRecord: true,
      });
    }
  }

  return Array.from(byId.values());
}

/**
 * Builds a deterministic combination key for a District + Scheme scope pair.
 */
export function buildCombinationKey(districtCode: string, schemeId: string): string {
  return `${districtCode.trim().toUpperCase()}::${schemeId.trim().toUpperCase()}`;
}

function buildCombinations(
  districts: readonly ApprovedDistrictEntry[],
  schemes: readonly ApprovedAssignableScheme[],
): readonly DistrictSchemeCombination[] {
  const combinations: DistrictSchemeCombination[] = [];
  for (const district of districts) {
    for (const scheme of schemes) {
      combinations.push({
        key: buildCombinationKey(district.districtCode, scheme.schemeId),
        stateCode: district.stateCode,
        stateLabelEn: district.stateLabelEn,
        stateLabelHi: district.stateLabelHi,
        districtCode: district.districtCode,
        districtLabelEn: district.districtLabelEn,
        districtLabelHi: district.districtLabelHi,
        schemeId: scheme.schemeId,
        schemeLabelEn: scheme.labelEn,
        schemeLabelHi: scheme.labelHi,
      });
    }
  }
  return combinations;
}

/**
 * Resolves effective assignments for every Admin by combining baseline `MOCK_SUPER_ADMIN_DIRECTORY`
 * with immutable in-memory `statusOverrides` and `assignmentOverrides`.
 * Never mutates source mock constants.
 */
export function resolveAllEffectiveAdminAssignments(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  assignmentOverrides: Readonly<Record<string, AdminAssignmentOverride>>,
): readonly EffectiveAdminAssignment[] {
  const effectiveAdmins = applyAdminStatusOverrides(admins, statusOverrides);
  const approvedSchemes = getApprovedAssignableSchemes(admins);
  const schemeMap = new Map(approvedSchemes.map((s) => [s.schemeId, s]));

  return effectiveAdmins.map((admin) => {
    const override = assignmentOverrides[admin.id];

    let districts: readonly ApprovedDistrictEntry[];
    let schemes: readonly ApprovedAssignableScheme[];

    if (override) {
      districts = override.districtCodes
        .map((code) => findApprovedDistrictByCode(code))
        .filter((d): d is ApprovedDistrictEntry => Boolean(d));
      schemes = override.schemeIds
        .map((id) => schemeMap.get(id))
        .filter((s): s is ApprovedAssignableScheme => Boolean(s));
    } else {
      const baselineDistrict = findApprovedDistrictByNames(
        admin.assignedState,
        admin.assignedDistrict,
      );
      districts = baselineDistrict ? [baselineDistrict] : [];
      schemes = admin.assignedSchemeIds
        .map((id) => schemeMap.get(id))
        .filter((s): s is ApprovedAssignableScheme => Boolean(s));
    }

    const combinations = buildCombinations(districts, schemes);
    return {
      adminId: admin.id,
      adminCode: admin.adminCode,
      displayName: admin.displayName,
      status: admin.status,
      districts,
      schemes,
      combinations,
      hasAssignments: districts.length > 0 || schemes.length > 0,
      hasActiveScopeCoverage: districts.length > 0 && schemes.length > 0,
    };
  });
}

/**
 * Resolves effective assignment metadata for a single Admin by ID or Admin Code.
 */
export function resolveSingleAdminAssignment(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  assignmentOverrides: Readonly<Record<string, AdminAssignmentOverride>>,
  adminId: string | undefined,
): EffectiveAdminAssignment | null {
  const normalized = adminId?.trim().toLowerCase() ?? '';
  if (!normalized) {
    return null;
  }
  const all = resolveAllEffectiveAdminAssignments(admins, statusOverrides, assignmentOverrides);
  return (
    all.find(
      (entry) =>
        entry.adminId.toLowerCase() === normalized ||
        entry.adminCode.toLowerCase() === normalized,
    ) ?? null
  );
}

/**
 * Detects overlapping District + Scheme responsibilities between a proposed scope for `targetAdminId`
 * and all other Admins in the directory.
 */
export function detectPotentialAssignmentConflicts(
  effectiveAssignments: readonly EffectiveAdminAssignment[],
  targetAdminId: string,
  proposedDistricts: readonly ApprovedDistrictEntry[],
  proposedSchemes: readonly ApprovedAssignableScheme[],
): readonly AssignmentConflictDetail[] {
  const proposedCombos = buildCombinations(proposedDistricts, proposedSchemes);
  if (proposedCombos.length === 0) {
    return [];
  }

  const others = effectiveAssignments.filter((entry) => entry.adminId !== targetAdminId);
  const conflicts: AssignmentConflictDetail[] = [];

  for (const combo of proposedCombos) {
    const conflictingAdmins: ConflictingAdminRef[] = [];
    for (const other of others) {
      if (other.combinations.some((c) => c.key === combo.key)) {
        conflictingAdmins.push({
          adminId: other.adminId,
          adminCode: other.adminCode,
          displayName: other.displayName,
          status: other.status,
        });
      }
    }

    if (conflictingAdmins.length > 0) {
      conflicts.push({
        combinationKey: combo.key,
        stateLabelEn: combo.stateLabelEn,
        stateLabelHi: combo.stateLabelHi,
        districtCode: combo.districtCode,
        districtLabelEn: combo.districtLabelEn,
        districtLabelHi: combo.districtLabelHi,
        schemeId: combo.schemeId,
        schemeLabelEn: combo.schemeLabelEn,
        schemeLabelHi: combo.schemeLabelHi,
        conflictingAdmins,
      });
    }
  }

  return conflicts;
}

export interface AddDistrictParams {
  readonly adminId: string;
  readonly stateCode: string;
  readonly districtCode: string;
  readonly allowOverlap?: boolean;
}

/**
 * Validates and adds a District to an Active Admin in immutable in-memory state.
 * Detects overlapping District + Scheme responsibilities and requires explicit `allowOverlap: true`
 * confirmation before saving overlaps without ever overwriting another Admin's assignment.
 */
export function addDistrictToAdmin(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  assignmentOverrides: Readonly<Record<string, AdminAssignmentOverride>>,
  params: AddDistrictParams,
): AssignmentMutationResult {
  const allEffective = resolveAllEffectiveAdminAssignments(
    admins,
    statusOverrides,
    assignmentOverrides,
  );
  const target = allEffective.find(
    (entry) =>
      entry.adminId.toLowerCase() === params.adminId.trim().toLowerCase() ||
      entry.adminCode.toLowerCase() === params.adminId.trim().toLowerCase(),
  );

  if (!target) {
    return { ok: false, error: 'admin_not_found' };
  }
  if (target.status !== 'active') {
    return { ok: false, error: 'admin_inactive' };
  }

  const normalizedState = params.stateCode.trim().toUpperCase();
  const stateEntry = DEMO_INDIAN_STATES.find((s) => s.code.toUpperCase() === normalizedState);
  if (!stateEntry) {
    return { ok: false, error: 'invalid_state' };
  }

  const districtEntry = findApprovedDistrictByCode(params.districtCode);
  if (!districtEntry) {
    return { ok: false, error: 'invalid_district' };
  }
  if (districtEntry.stateCode.toUpperCase() !== stateEntry.code.toUpperCase()) {
    return { ok: false, error: 'invalid_state_district_pair' };
  }

  if (target.districts.some((d) => d.districtCode === districtEntry.districtCode)) {
    return { ok: false, error: 'duplicate_district' };
  }

  const nextDistricts = [...target.districts, districtEntry];
  const conflicts = detectPotentialAssignmentConflicts(
    allEffective,
    target.adminId,
    [districtEntry],
    target.schemes,
  );

  if (conflicts.length > 0 && !params.allowOverlap) {
    return {
      ok: false,
      error: 'conflict_requires_confirmation',
      conflicts,
    };
  }

  const nextOverrides: Readonly<Record<string, AdminAssignmentOverride>> = {
    ...assignmentOverrides,
    [target.adminId]: {
      districtCodes: nextDistricts.map((d) => d.districtCode),
      schemeIds: target.schemes.map((s) => s.schemeId),
    },
  };

  const updatedAssignment = resolveSingleAdminAssignment(
    admins,
    statusOverrides,
    nextOverrides,
    target.adminId,
  );

  if (!updatedAssignment) {
    return { ok: false, error: 'admin_not_found' };
  }

  return {
    ok: true,
    nextOverrides,
    updatedAssignment,
    overlapsConfirmed: conflicts,
  };
}

export interface RemoveDistrictParams {
  readonly adminId: string;
  readonly districtCode: string;
}

/**
 * Validates and removes an assigned District from an Active Admin.
 */
export function removeDistrictFromAdmin(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  assignmentOverrides: Readonly<Record<string, AdminAssignmentOverride>>,
  params: RemoveDistrictParams,
): AssignmentMutationResult {
  const target = resolveSingleAdminAssignment(
    admins,
    statusOverrides,
    assignmentOverrides,
    params.adminId,
  );

  if (!target) {
    return { ok: false, error: 'admin_not_found' };
  }
  if (target.status !== 'active') {
    return { ok: false, error: 'admin_inactive' };
  }

  const normalizedDistrict = params.districtCode.trim().toUpperCase();
  const exists = target.districts.some((d) => d.districtCode.toUpperCase() === normalizedDistrict);
  if (!exists) {
    return { ok: false, error: 'district_not_assigned' };
  }

  const nextDistrictCodes = target.districts
    .filter((d) => d.districtCode.toUpperCase() !== normalizedDistrict)
    .map((d) => d.districtCode);

  const nextOverrides: Readonly<Record<string, AdminAssignmentOverride>> = {
    ...assignmentOverrides,
    [target.adminId]: {
      districtCodes: nextDistrictCodes,
      schemeIds: target.schemes.map((s) => s.schemeId),
    },
  };

  const updatedAssignment = resolveSingleAdminAssignment(
    admins,
    statusOverrides,
    nextOverrides,
    target.adminId,
  );

  if (!updatedAssignment) {
    return { ok: false, error: 'admin_not_found' };
  }

  return {
    ok: true,
    nextOverrides,
    updatedAssignment,
    overlapsConfirmed: [],
  };
}

export interface AddSchemeParams {
  readonly adminId: string;
  readonly schemeId: string;
  readonly allowOverlap?: boolean;
}

/**
 * Validates and adds an approved Scheme to an Active Admin in immutable in-memory state.
 * Detects overlapping District + Scheme responsibilities and requires explicit confirmation.
 */
export function addSchemeToAdmin(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  assignmentOverrides: Readonly<Record<string, AdminAssignmentOverride>>,
  params: AddSchemeParams,
): AssignmentMutationResult {
  const allEffective = resolveAllEffectiveAdminAssignments(
    admins,
    statusOverrides,
    assignmentOverrides,
  );
  const target = allEffective.find(
    (entry) =>
      entry.adminId.toLowerCase() === params.adminId.trim().toLowerCase() ||
      entry.adminCode.toLowerCase() === params.adminId.trim().toLowerCase(),
  );

  if (!target) {
    return { ok: false, error: 'admin_not_found' };
  }
  if (target.status !== 'active') {
    return { ok: false, error: 'admin_inactive' };
  }

  const approvedSchemes = getApprovedAssignableSchemes(admins);
  const normalizedSchemeId = params.schemeId.trim().toUpperCase();
  const schemeEntry = approvedSchemes.find(
    (s) => s.schemeId.toUpperCase() === normalizedSchemeId,
  );
  if (!schemeEntry) {
    return { ok: false, error: 'invalid_scheme' };
  }

  if (target.schemes.some((s) => s.schemeId === schemeEntry.schemeId)) {
    return { ok: false, error: 'duplicate_scheme' };
  }

  const nextSchemes = [...target.schemes, schemeEntry];
  const conflicts = detectPotentialAssignmentConflicts(
    allEffective,
    target.adminId,
    target.districts,
    [schemeEntry],
  );

  if (conflicts.length > 0 && !params.allowOverlap) {
    return {
      ok: false,
      error: 'conflict_requires_confirmation',
      conflicts,
    };
  }

  const nextOverrides: Readonly<Record<string, AdminAssignmentOverride>> = {
    ...assignmentOverrides,
    [target.adminId]: {
      districtCodes: target.districts.map((d) => d.districtCode),
      schemeIds: nextSchemes.map((s) => s.schemeId),
    },
  };

  const updatedAssignment = resolveSingleAdminAssignment(
    admins,
    statusOverrides,
    nextOverrides,
    target.adminId,
  );

  if (!updatedAssignment) {
    return { ok: false, error: 'admin_not_found' };
  }

  return {
    ok: true,
    nextOverrides,
    updatedAssignment,
    overlapsConfirmed: conflicts,
  };
}

export interface RemoveSchemeParams {
  readonly adminId: string;
  readonly schemeId: string;
}

/**
 * Validates and removes an assigned Scheme from an Active Admin.
 */
export function removeSchemeFromAdmin(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  assignmentOverrides: Readonly<Record<string, AdminAssignmentOverride>>,
  params: RemoveSchemeParams,
): AssignmentMutationResult {
  const target = resolveSingleAdminAssignment(
    admins,
    statusOverrides,
    assignmentOverrides,
    params.adminId,
  );

  if (!target) {
    return { ok: false, error: 'admin_not_found' };
  }
  if (target.status !== 'active') {
    return { ok: false, error: 'admin_inactive' };
  }

  const normalizedSchemeId = params.schemeId.trim().toUpperCase();
  const exists = target.schemes.some((s) => s.schemeId.toUpperCase() === normalizedSchemeId);
  if (!exists) {
    return { ok: false, error: 'scheme_not_assigned' };
  }

  const nextSchemeIds = target.schemes
    .filter((s) => s.schemeId.toUpperCase() !== normalizedSchemeId)
    .map((s) => s.schemeId);

  const nextOverrides: Readonly<Record<string, AdminAssignmentOverride>> = {
    ...assignmentOverrides,
    [target.adminId]: {
      districtCodes: target.districts.map((d) => d.districtCode),
      schemeIds: nextSchemeIds,
    },
  };

  const updatedAssignment = resolveSingleAdminAssignment(
    admins,
    statusOverrides,
    nextOverrides,
    target.adminId,
  );

  if (!updatedAssignment) {
    return { ok: false, error: 'admin_not_found' };
  }

  return {
    ok: true,
    nextOverrides,
    updatedAssignment,
    overlapsConfirmed: [],
  };
}

/**
 * Computes platform-wide assignment oversight metrics, District distribution, Scheme distribution,
 * and District + Scheme responsibility matrix strictly from underlying datasets and in-memory overrides.
 */
export function computePlatformAssignmentOverview(
  admins: readonly DemoAdminDirectoryRecord[],
  statusOverrides: Readonly<Record<string, DemoAdminAccountStatus>>,
  assignmentOverrides: Readonly<Record<string, AdminAssignmentOverride>>,
): PlatformAssignmentOverviewData {
  const effectiveAssignments = resolveAllEffectiveAdminAssignments(
    admins,
    statusOverrides,
    assignmentOverrides,
  );

  const totalAdmins = effectiveAssignments.length;
  let activeAdmins = 0;
  let inactiveAdmins = 0;
  let adminsWithAssignments = 0;
  let adminsWithoutAssignments = 0;

  const districtMap = new Map<
    string,
    {
      district: ApprovedDistrictEntry;
      admins: ConflictingAdminRef[];
    }
  >();

  const schemeMap = new Map<
    string,
    {
      scheme: ApprovedAssignableScheme;
      admins: ConflictingAdminRef[];
    }
  >();

  const matrixMap = new Map<
    string,
    {
      combination: DistrictSchemeCombination;
      admins: ConflictingAdminRef[];
    }
  >();

  for (const entry of effectiveAssignments) {
    if (entry.status === 'active') {
      activeAdmins += 1;
    } else {
      inactiveAdmins += 1;
    }

    if (entry.hasAssignments) {
      adminsWithAssignments += 1;
    } else {
      adminsWithoutAssignments += 1;
    }

    const adminRef: ConflictingAdminRef = {
      adminId: entry.adminId,
      adminCode: entry.adminCode,
      displayName: entry.displayName,
      status: entry.status,
    };

    for (const district of entry.districts) {
      const existing = districtMap.get(district.districtCode);
      if (existing) {
        existing.admins.push(adminRef);
      } else {
        districtMap.set(district.districtCode, {
          district,
          admins: [adminRef],
        });
      }
    }

    for (const scheme of entry.schemes) {
      const existing = schemeMap.get(scheme.schemeId);
      if (existing) {
        existing.admins.push(adminRef);
      } else {
        schemeMap.set(scheme.schemeId, {
          scheme,
          admins: [adminRef],
        });
      }
    }

    for (const combo of entry.combinations) {
      const existing = matrixMap.get(combo.key);
      if (existing) {
        existing.admins.push(adminRef);
      } else {
        matrixMap.set(combo.key, {
          combination: combo,
          admins: [adminRef],
        });
      }
    }
  }

  const districtDistribution: DistrictDistributionItem[] = Array.from(districtMap.values())
    .map(({ district, admins: assigned }) => ({
      stateCode: district.stateCode,
      stateLabelEn: district.stateLabelEn,
      stateLabelHi: district.stateLabelHi,
      districtCode: district.districtCode,
      districtLabelEn: district.districtLabelEn,
      districtLabelHi: district.districtLabelHi,
      adminCount: assigned.length,
      admins: assigned,
    }))
    .sort((a, b) => a.districtLabelEn.localeCompare(b.districtLabelEn, 'en'));

  const schemeDistribution: SchemeDistributionItem[] = Array.from(schemeMap.values())
    .map(({ scheme, admins: assigned }) => ({
      schemeId: scheme.schemeId,
      labelEn: scheme.labelEn,
      labelHi: scheme.labelHi,
      adminCount: assigned.length,
      admins: assigned,
    }))
    .sort((a, b) => a.schemeId.localeCompare(b.schemeId, 'en'));

  const responsibilityMatrix: ResponsibilityMatrixEntry[] = Array.from(matrixMap.values())
    .map(({ combination, admins: assigned }) => ({
      combinationKey: combination.key,
      stateCode: combination.stateCode,
      stateLabelEn: combination.stateLabelEn,
      stateLabelHi: combination.stateLabelHi,
      districtCode: combination.districtCode,
      districtLabelEn: combination.districtLabelEn,
      districtLabelHi: combination.districtLabelHi,
      schemeId: combination.schemeId,
      schemeLabelEn: combination.schemeLabelEn,
      schemeLabelHi: combination.schemeLabelHi,
      assignedAdmins: assigned,
      hasConflict: assigned.length > 1,
    }))
    .sort((a, b) => {
      const distCmp = a.districtLabelEn.localeCompare(b.districtLabelEn, 'en');
      if (distCmp !== 0) {
        return distCmp;
      }
      return a.schemeId.localeCompare(b.schemeId, 'en');
    });

  const overlappingCombinationsCount = responsibilityMatrix.filter((row) => row.hasConflict).length;

  return {
    totalAdmins,
    activeAdmins,
    inactiveAdmins,
    totalAssignedDistricts: districtDistribution.length,
    totalAssignedSchemes: schemeDistribution.length,
    adminsWithAssignments,
    adminsWithoutAssignments,
    totalActiveCombinations: responsibilityMatrix.length,
    overlappingCombinationsCount,
    districtDistribution,
    schemeDistribution,
    responsibilityMatrix,
    effectiveAssignments,
  };
}

/**
 * Filters the platform-wide District + Scheme responsibility matrix by search text, Admin, District,
 * Scheme, or conflict-only flag.
 */
export function filterResponsibilityMatrix(
  matrix: readonly ResponsibilityMatrixEntry[],
  query: AssignmentOverviewFilterQuery,
): readonly ResponsibilityMatrixEntry[] {
  const normalizedSearch = query.search.trim().toLowerCase();

  return matrix.filter((entry) => {
    if (query.conflictsOnly && !entry.hasConflict) {
      return false;
    }

    if (
      query.adminId !== 'all' &&
      !entry.assignedAdmins.some((admin) => admin.adminId === query.adminId)
    ) {
      return false;
    }

    if (query.districtCode !== 'all' && entry.districtCode !== query.districtCode) {
      return false;
    }

    if (query.schemeId !== 'all' && entry.schemeId !== query.schemeId) {
      return false;
    }

    if (normalizedSearch) {
      const matchesDistrict =
        entry.districtLabelEn.toLowerCase().includes(normalizedSearch) ||
        entry.districtLabelHi.toLowerCase().includes(normalizedSearch) ||
        entry.stateLabelEn.toLowerCase().includes(normalizedSearch) ||
        entry.districtCode.toLowerCase().includes(normalizedSearch);
      const matchesScheme =
        entry.schemeId.toLowerCase().includes(normalizedSearch) ||
        entry.schemeLabelEn.toLowerCase().includes(normalizedSearch) ||
        entry.schemeLabelHi.toLowerCase().includes(normalizedSearch);
      const matchesAdmin = entry.assignedAdmins.some(
        (admin) =>
          admin.adminCode.toLowerCase().includes(normalizedSearch) ||
          admin.displayName.toLowerCase().includes(normalizedSearch),
      );
      if (!matchesDistrict && !matchesScheme && !matchesAdmin) {
        return false;
      }
    }

    return true;
  });
}
