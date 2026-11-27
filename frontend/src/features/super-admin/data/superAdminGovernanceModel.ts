export type DemoAuditActorRole = 'super_admin' | 'admin' | 'system_demo';

export type DemoAuditEventCategory =
  | 'admin_status'
  | 'assignment'
  | 'application_workflow'
  | 'document_review'
  | 'settings'
  | 'profile';

export type DemoAuditEventStatus =
  | 'completed'
  | 'conflict_confirmed'
  | 'correction_requested'
  | 'info';

export type DemoAuditEventOrigin = 'seeded_demo' | 'session_demo';

export interface DemoAuditLogEvent {
  readonly id: string;
  readonly eventTypeEn: string;
  readonly eventTypeHi: string;
  readonly category: DemoAuditEventCategory;
  readonly actorLabel: string;
  readonly actorRole: DemoAuditActorRole;
  readonly affectedEntity: string;
  readonly affectedEntityId: string;
  readonly timestamp: string;
  readonly status: DemoAuditEventStatus;
  readonly descriptionEn: string;
  readonly descriptionHi: string;
  readonly detailsEn: string;
  readonly detailsHi: string;
  readonly origin: DemoAuditEventOrigin;
  readonly isDemoRecord: true;
}

export type AuditLogSortDirection = 'desc' | 'asc';

export interface AuditLogQuery {
  readonly search: string;
  readonly actorRole: 'all' | DemoAuditActorRole;
  readonly category: 'all' | DemoAuditEventCategory;
  readonly status: 'all' | DemoAuditEventStatus;
  readonly dateFrom: string;
  readonly dateTo: string;
  readonly sortDir: AuditLogSortDirection;
  readonly page: number;
  readonly pageSize: number;
}

export interface AuditDateRangeValidation {
  readonly valid: boolean;
  readonly error?: 'invalid_date_format' | 'start_after_end';
}

export interface AuditLogQueryResult {
  readonly totalEventsCount: number;
  readonly totalFilteredCount: number;
  readonly totalPages: number;
  readonly currentPage: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly dateRangeValidation: AuditDateRangeValidation;
  readonly items: readonly DemoAuditLogEvent[];
}

export interface DemoPlatformSettings {
  readonly platformDisplayName: string;
  readonly platformTagline: string;
  readonly defaultLanguage: 'en' | 'hi';
  readonly supportedLanguages: readonly ('en' | 'hi')[];
  readonly sessionTimeoutMinutesInfo: number;
  readonly supportContactEmail: string;
  readonly supportContactPhone: string;
  readonly demoEnvironmentLabel: string;
}

export interface DemoPlatformSettingsInput {
  readonly platformDisplayName: string;
  readonly platformTagline: string;
  readonly defaultLanguage: 'en' | 'hi';
  readonly sessionTimeoutMinutesInfo: number;
  readonly supportContactEmail: string;
  readonly supportContactPhone: string;
}

export type PlatformSettingsFieldError =
  | 'display_name_invalid'
  | 'tagline_invalid'
  | 'default_language_invalid'
  | 'session_timeout_invalid'
  | 'support_email_invalid'
  | 'support_phone_invalid'
  | 'sensitive_data_forbidden';

export type PlatformSettingsValidationResult =
  | { readonly valid: true; readonly sanitized: DemoPlatformSettings }
  | { readonly valid: false; readonly errors: readonly PlatformSettingsFieldError[] };

export interface DemoSuperAdminProfile {
  readonly id: string;
  readonly superAdminCode: string;
  readonly role: 'super_admin';
  readonly displayName: string;
  readonly demoEmail: string;
  readonly contactDisplay: string;
  readonly governanceScopeEn: string;
  readonly governanceScopeHi: string;
  readonly accountStatus: 'active';
  readonly lastDemoLoginAt: string;
  readonly isDemoRecord: true;
}

export interface SafeProfileEditInput {
  readonly displayName: string;
  readonly contactDisplay: string;
}

export type SafeProfileValidationError =
  | 'display_name_invalid'
  | 'contact_display_invalid'
  | 'sensitive_data_forbidden';

export type SafeProfileValidationResult =
  | { readonly valid: true; readonly sanitized: SafeProfileEditInput }
  | { readonly valid: false; readonly errors: readonly SafeProfileValidationError[] };
