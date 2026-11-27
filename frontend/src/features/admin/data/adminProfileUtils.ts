import type { BilingualLabel } from './adminDashboardModel';
import { DEMO_ADMIN_ASSIGNMENT_SCOPE } from './mockAdminApplications';

export interface DemoAdminOwnProfile {
  readonly id: string;
  readonly adminCode: string;
  readonly role: 'admin';
  readonly displayName: string;
  readonly demoEmail: string;
  readonly contactDisplay: string;
  readonly accountStatus: 'active';
  readonly assignedState: string;
  readonly assignedDistrict: string;
  readonly assignedSchemeIds: readonly string[];
  readonly assignedSchemeLabels: Readonly<Record<string, BilingualLabel>>;
  readonly lastDemoLoginAt: string;
  readonly isDemoRecord: true;
}

export interface AdminProfileEditInput {
  readonly displayName: string;
  readonly contactDisplay: string;
}

export type AdminProfileValidationError =
  | 'display_name_invalid'
  | 'contact_display_invalid'
  | 'sensitive_data_forbidden';

export type AdminProfileValidationResult =
  | { readonly valid: true; readonly sanitized: AdminProfileEditInput }
  | { readonly valid: false; readonly errors: readonly AdminProfileValidationError[] };

/**
 * Immutable baseline profile for the authenticated demo Admin (`ADM-DL-01`).
 * Scoped strictly to `DEMO_ADMIN_ASSIGNMENT_SCOPE` — never exposes other Admins' data.
 */
export const DEFAULT_DEMO_ADMIN_PROFILE: DemoAdminOwnProfile = {
  id: 'adm-demo-dl-01',
  adminCode: DEMO_ADMIN_ASSIGNMENT_SCOPE.adminId,
  role: 'admin',
  displayName: 'Demo Admin — New Delhi Desk',
  demoEmail: 'adm-dl-01@demo.carenest.invalid',
  contactDisplay: '+91 90000 00001 (Demo Desk)',
  accountStatus: 'active',
  assignedState: DEMO_ADMIN_ASSIGNMENT_SCOPE.assignedState,
  assignedDistrict: DEMO_ADMIN_ASSIGNMENT_SCOPE.assignedDistrict,
  assignedSchemeIds: DEMO_ADMIN_ASSIGNMENT_SCOPE.assignedSchemeIds,
  assignedSchemeLabels: DEMO_ADMIN_ASSIGNMENT_SCOPE.assignedSchemeLabels,
  lastDemoLoginAt: '2026-03-22T10:15:00.000Z',
  isDemoRecord: true,
} as const;

const FORBIDDEN_SENSITIVE_PATTERN =
  /\b(password|passwd|otp|bearer\s+[a-z0-9._-]+|secret[_-]?key|api[_-]?key|access[_-]?token|refresh[_-]?token)\b/i;

export function validateAdminProfileEdit(
  input: AdminProfileEditInput,
): AdminProfileValidationResult {
  const errors: AdminProfileValidationError[] = [];
  const displayName = input.displayName.trim();
  const contactDisplay = input.contactDisplay.trim();

  if (displayName.length < 2 || displayName.length > 80) {
    errors.push('display_name_invalid');
  }
  if (contactDisplay.length > 0 && (contactDisplay.length < 6 || contactDisplay.length > 50)) {
    errors.push('contact_display_invalid');
  }
  if (
    FORBIDDEN_SENSITIVE_PATTERN.test(displayName) ||
    FORBIDDEN_SENSITIVE_PATTERN.test(contactDisplay)
  ) {
    errors.push('sensitive_data_forbidden');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    sanitized: { displayName, contactDisplay },
  };
}

/**
 * Returns a new immutable Admin profile with only safe display fields updated.
 * Never mutates `DEFAULT_DEMO_ADMIN_PROFILE`, role, or District + Scheme assignment scope.
 */
export function applyAdminProfileEdit(
  current: DemoAdminOwnProfile,
  input: AdminProfileEditInput,
):
  | { readonly ok: true; readonly updatedProfile: DemoAdminOwnProfile }
  | { readonly ok: false; readonly errors: readonly AdminProfileValidationError[] } {
  const validation = validateAdminProfileEdit(input);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  return {
    ok: true,
    updatedProfile: {
      ...current,
      displayName: validation.sanitized.displayName,
      contactDisplay: validation.sanitized.contactDisplay,
    },
  };
}
