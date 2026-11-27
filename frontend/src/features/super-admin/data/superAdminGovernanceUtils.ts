import type {
  AuditDateRangeValidation,
  AuditLogQuery,
  AuditLogQueryResult,
  DemoAuditActorRole,
  DemoAuditEventCategory,
  DemoAuditEventStatus,
  DemoAuditLogEvent,
  DemoPlatformSettings,
  DemoPlatformSettingsInput,
  DemoSuperAdminProfile,
  PlatformSettingsFieldError,
  PlatformSettingsValidationResult,
  SafeProfileEditInput,
  SafeProfileValidationError,
  SafeProfileValidationResult,
} from './superAdminGovernanceModel';

export const DEFAULT_AUDIT_LOG_PAGE_SIZE = 6;

export const DEFAULT_AUDIT_LOG_QUERY: AuditLogQuery = {
  search: '',
  actorRole: 'all',
  category: 'all',
  status: 'all',
  dateFrom: '',
  dateTo: '',
  sortDir: 'desc',
  page: 1,
  pageSize: DEFAULT_AUDIT_LOG_PAGE_SIZE,
};

/**
 * Immutable baseline frontend demonstration platform settings.
 * Never persisted to browser storage; resets automatically on Super Admin logout or session expiry.
 */
export const DEFAULT_DEMO_PLATFORM_SETTINGS: DemoPlatformSettings = {
  platformDisplayName: 'CareNest',
  platformTagline: 'Independent Healthcare & Insurance Assistance Platform (Frontend Demo)',
  defaultLanguage: 'en',
  supportedLanguages: ['en', 'hi'],
  sessionTimeoutMinutesInfo: 30,
  supportContactEmail: 'support@demo.carenest.invalid',
  supportContactPhone: '+91 1800-000-0000 (Demo)',
  demoEnvironmentLabel: 'Frontend-Only Demonstration Mode (No Live Backend)',
} as const;

/**
 * Immutable baseline fictional Super Admin profile.
 * Contains zero passwords, tokens, OTPs, or real personal data.
 */
export const DEFAULT_DEMO_SUPER_ADMIN_PROFILE: DemoSuperAdminProfile = {
  id: 'sup-gov-01',
  superAdminCode: 'SUP-GOV-01',
  role: 'super_admin',
  displayName: 'Demo Platform Governance Lead',
  demoEmail: 'superadmin@demo.carenest.invalid',
  contactDisplay: '+91 90000 00099 (Demo Desk)',
  governanceScopeEn: 'Platform-Wide Oversight (Demo)',
  governanceScopeHi: 'प्लेटफ़ॉर्म-व्यापी निगरानी (डेमो)',
  accountStatus: 'active',
  lastDemoLoginAt: '2026-03-22T10:30:00.000Z',
  isDemoRecord: true,
} as const;

/**
 * Seeded fictional demo audit log events covering all Phase 5.1–5.7 governance domains.
 * Clearly marked as `origin: 'seeded_demo'` and `isDemoRecord: true`.
 */
export const SEEDED_DEMO_AUDIT_EVENTS: readonly DemoAuditLogEvent[] = [
  {
    id: 'AUD-DEMO-2026-010',
    eventTypeEn: 'Admin Account Deactivated (Demo)',
    eventTypeHi: 'एडमिन खाता निष्क्रिय किया गया (डेमो)',
    category: 'admin_status',
    actorLabel: 'SUP-GOV-01',
    actorRole: 'super_admin',
    affectedEntity: 'Demo Admin — Lucknow Desk',
    affectedEntityId: 'ADM-UP-01',
    timestamp: '2026-03-22T09:45:00.000Z',
    status: 'completed',
    descriptionEn: 'Temporary demo status updated from Active to Inactive for ADM-UP-01.',
    descriptionHi: 'ADM-UP-01 के लिए अस्थायी डेमो स्थिति सक्रिय से निष्क्रिय में अपडेट की गई।',
    detailsEn:
      'Seeded demo governance record illustrating Admin deactivation. Assignment controls for Inactive Admins are locked in frontend demonstration mode.',
    detailsHi:
      'एडमिन निष्क्रियकरण को दर्शाने वाला सीडेड डेमो गवर्नेंस रिकॉर्ड। निष्क्रिय एडमिन के असाइनमेंट नियंत्रण लॉक रहते हैं।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
  {
    id: 'AUD-DEMO-2026-009',
    eventTypeEn: 'District Assignment Added (Demo)',
    eventTypeHi: 'जिला असाइनमेंट जोड़ा गया (डेमो)',
    category: 'assignment',
    actorLabel: 'SUP-GOV-01',
    actorRole: 'super_admin',
    affectedEntity: 'ADM-DL-01 · New Delhi (DL-NEW)',
    affectedEntityId: 'ADM-DL-01',
    timestamp: '2026-03-21T16:15:00.000Z',
    status: 'completed',
    descriptionEn: 'Approved district New Delhi (Delhi) assigned to ADM-DL-01.',
    descriptionHi: 'स्वीकृत जिला नई दिल्ली (दिल्ली) ADM-DL-01 को सौंपा गया।',
    detailsEn:
      'Seeded demo record reflecting baseline District + Scheme scope setup from the approved State → District reference list.',
    detailsHi:
      'स्वीकृत राज्य → जिला संदर्भ सूची से बेसलाइन जिला + योजना दायरे को दर्शाने वाला सीडेड डेमो रिकॉर्ड।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
  {
    id: 'AUD-DEMO-2026-008',
    eventTypeEn: 'Scheme Assignment Added (Demo)',
    eventTypeHi: 'योजना असाइनमेंट जोड़ा गया (डेमो)',
    category: 'assignment',
    actorLabel: 'SUP-GOV-01',
    actorRole: 'super_admin',
    affectedEntity: 'ADM-DL-01 · CN-DEMO-SCH-02',
    affectedEntityId: 'CN-DEMO-SCH-02',
    timestamp: '2026-03-21T15:30:00.000Z',
    status: 'completed',
    descriptionEn: 'Owner-approved demo scheme CN-DEMO-SCH-02 assigned to ADM-DL-01.',
    descriptionHi: 'स्वामी-अनुमोदित डेमो योजना CN-DEMO-SCH-02 ADM-DL-01 को सौंपी गई।',
    detailsEn:
      'Seeded demo record confirming scheme scope assignment. Assigning a scheme does not automatically grant access to unassigned districts.',
    detailsHi:
      'योजना दायरा असाइनमेंट की पुष्टि करने वाला सीडेड डेमो रिकॉर्ड।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
  {
    id: 'AUD-DEMO-2026-007',
    eventTypeEn: 'Overlap Review Logged (Demo)',
    eventTypeHi: 'ओवरलैप समीक्षा दर्ज (डेमो)',
    category: 'assignment',
    actorLabel: 'SUP-GOV-01',
    actorRole: 'super_admin',
    affectedEntity: 'Pune (MH-PUN) · CN-DEMO-SCH-01',
    affectedEntityId: 'MH-PUN::CN-DEMO-SCH-01',
    timestamp: '2026-03-20T14:20:00.000Z',
    status: 'conflict_confirmed',
    descriptionEn: 'Explicit conflict check reviewed for overlapping District + Scheme scope.',
    descriptionHi: 'ओवरलैपिंग जिला + योजना दायरे के लिए स्पष्ट टकराव जांच की समीक्षा की गई।',
    detailsEn:
      'Seeded demo record demonstrating explicit Super Admin conflict review without silently overwriting existing Admin assignments.',
    detailsHi:
      'मौजूदा एडमिन असाइनमेंट को ओवरराइट किए बिना स्पष्ट टकराव समीक्षा को दर्शाने वाला सीडेड डेमो रिकॉर्ड।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
  {
    id: 'AUD-DEMO-2026-006',
    eventTypeEn: 'Application Status Updated (Demo)',
    eventTypeHi: 'आवेदन स्थिति अपडेट की गई (डेमो)',
    category: 'application_workflow',
    actorLabel: 'ADM-DL-01',
    actorRole: 'admin',
    affectedEntity: 'CN-APP-2026-1002',
    affectedEntityId: 'app-demo-002',
    timestamp: '2026-03-20T11:10:00.000Z',
    status: 'completed',
    descriptionEn: 'Demo application CN-APP-2026-1002 moved to Under Review within New Delhi scope.',
    descriptionHi: 'डेमो आवेदन CN-APP-2026-1002 को नई दिल्ली दायरे में समीक्षाधीन स्थिति में ले जाया गया।',
    detailsEn:
      'Seeded demo workflow event scoped strictly to New Delhi + CN-DEMO-SCH-02. Simulated statuses do not represent real benefit decisions.',
    detailsHi:
      'नई दिल्ली + CN-DEMO-SCH-02 तक सीमित सीडेड डेमो वर्कफ़्लो घटना।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
  {
    id: 'AUD-DEMO-2026-005',
    eventTypeEn: 'Document Accepted (Demo)',
    eventTypeHi: 'दस्तावेज़ स्वीकृत (डेमो)',
    category: 'document_review',
    actorLabel: 'ADM-DL-01',
    actorRole: 'admin',
    affectedEntity: 'CN-APP-2026-1003 · Identity Proof (Demo)',
    affectedEntityId: 'doc-demo-301',
    timestamp: '2026-03-19T17:05:00.000Z',
    status: 'completed',
    descriptionEn: 'Submitted demo Identity Proof metadata marked Accepted (Demo).',
    descriptionHi: 'जमा किया गया डेमो पहचान प्रमाण मेटाडेटा स्वीकृत (डेमो) के रूप में चिह्नित।',
    detailsEn:
      'Seeded demo document review action. No real citizen document files or identity numbers are stored or displayed.',
    detailsHi:
      'सीडेड डेमो दस्तावेज़ समीक्षा कार्रवाई। कोई वास्तविक नागरिक दस्तावेज़ या पहचान संख्या संग्रहीत नहीं है।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
  {
    id: 'AUD-DEMO-2026-004',
    eventTypeEn: 'Document Correction Requested (Demo)',
    eventTypeHi: 'दस्तावेज़ सुधार अनुरोधित (डेमो)',
    category: 'document_review',
    actorLabel: 'ADM-DL-01',
    actorRole: 'admin',
    affectedEntity: 'CN-APP-2026-1004 · Address Proof (Demo)',
    affectedEntityId: 'doc-demo-402',
    timestamp: '2026-03-19T12:40:00.000Z',
    status: 'correction_requested',
    descriptionEn: 'Correction requested on demo Address Proof metadata with mandatory reason.',
    descriptionHi: 'अनिवार्य कारण के साथ डेमो पता प्रमाण मेटाडेटा पर सुधार का अनुरोध किया गया।',
    detailsEn:
      'Seeded demo record illustrating correction-required workflow validation. No external email or SMS notifications are sent.',
    detailsHi:
      'सुधार-आवश्यक वर्कफ़्लो सत्यापन को दर्शाने वाला सीडेड डेमो रिकॉर्ड।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
  {
    id: 'AUD-DEMO-2026-003',
    eventTypeEn: 'Additional Document Requested (Demo)',
    eventTypeHi: 'अतिरिक्त दस्तावेज़ अनुरोधित (डेमो)',
    category: 'document_review',
    actorLabel: 'ADM-DL-01',
    actorRole: 'admin',
    affectedEntity: 'CN-APP-2026-1005',
    affectedEntityId: 'app-demo-005',
    timestamp: '2026-03-18T15:00:00.000Z',
    status: 'correction_requested',
    descriptionEn: 'Additional supporting clarification document requested in demo workflow.',
    descriptionHi: 'डेमो वर्कफ़्लो में अतिरिक्त सहायक स्पष्टीकरण दस्तावेज़ का अनुरोध किया गया।',
    detailsEn:
      'Seeded demo record illustrating Phase 5.4 Additional Document Request simulation without external citizen messaging.',
    detailsHi:
      'बाहरी नागरिक संदेश के बिना अतिरिक्त दस्तावेज़ अनुरोध को दर्शाने वाला सीडेड डेमो रिकॉर्ड।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
  {
    id: 'AUD-DEMO-2026-002',
    eventTypeEn: 'Platform Settings Baseline Loaded (Demo)',
    eventTypeHi: 'प्लेटफ़ॉर्म सेटिंग्स बेसलाइन लोड की गई (डेमो)',
    category: 'settings',
    actorLabel: 'SYSTEM-DEMO',
    actorRole: 'system_demo',
    affectedEntity: 'Platform Configuration (Demo)',
    affectedEntityId: 'CFG-DEMO-DEFAULT',
    timestamp: '2026-03-18T09:00:00.000Z',
    status: 'info',
    descriptionEn: 'Default frontend demonstration branding and language preferences initialized.',
    descriptionHi: 'डिफ़ॉल्ट फ्रंटएंड डेमो ब्रांडिंग और भाषा प्राथमिकताएँ प्रारंभ की गईं।',
    detailsEn:
      'Seeded demo informational record. Settings exist only in React memory and do not alter production infrastructure.',
    detailsHi:
      'सीडेड डेमो सूचनात्मक रिकॉर्ड। सेटिंग्स केवल React मेमोरी में मौजूद हैं।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
  {
    id: 'AUD-DEMO-2026-001',
    eventTypeEn: 'Governance Profile Reviewed (Demo)',
    eventTypeHi: 'गवर्नेंस प्रोफ़ाइल की समीक्षा की गई (डेमो)',
    category: 'profile',
    actorLabel: 'SUP-GOV-01',
    actorRole: 'super_admin',
    affectedEntity: 'Demo Platform Governance Lead',
    affectedEntityId: 'SUP-GOV-01',
    timestamp: '2026-03-17T10:30:00.000Z',
    status: 'info',
    descriptionEn: 'Super Admin fictional demo profile metadata verified for session display.',
    descriptionHi: 'सत्र प्रदर्शन के लिए सुपर एडमिन काल्पनिक डेमो प्रोफ़ाइल मेटाडेटा सत्यापित किया गया।',
    detailsEn:
      'Seeded demo profile record containing non-sensitive display identifiers only.',
    detailsHi:
      'केवल गैर-संवेदनशील प्रदर्शन पहचानकर्ताओं वाला सीडेड डेमो प्रोफ़ाइल रिकॉर्ड।',
    origin: 'seeded_demo',
    isDemoRecord: true,
  },
] as const;

const FORBIDDEN_SENSITIVE_PATTERN =
  /\b(password|passwd|otp|bearer\s+[a-z0-9._-]+|secret[_-]?key|api[_-]?key|access[_-]?token|refresh[_-]?token)\b/i;

/**
 * Checks whether a string contains forbidden credential/secret keywords that must never appear
 * in demo audit logs, settings, or profile fields.
 */
export function containsForbiddenSensitiveData(value: string): boolean {
  return FORBIDDEN_SENSITIVE_PATTERN.test(value);
}

/**
 * Validates optional ISO date bounds (`YYYY-MM-DD`) for audit log filtering.
 */
export function validateAuditDateRange(dateFrom: string, dateTo: string): AuditDateRangeValidation {
  const isoPattern = /^\d{4}-\d{2}-\d{2}$/;
  const trimmedFrom = dateFrom.trim();
  const trimmedTo = dateTo.trim();

  if (trimmedFrom && !isoPattern.test(trimmedFrom)) {
    return { valid: false, error: 'invalid_date_format' };
  }
  if (trimmedTo && !isoPattern.test(trimmedTo)) {
    return { valid: false, error: 'invalid_date_format' };
  }

  if (trimmedFrom && trimmedTo) {
    const startMs = Date.parse(`${trimmedFrom}T00:00:00.000Z`);
    const endMs = Date.parse(`${trimmedTo}T23:59:59.999Z`);
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
      return { valid: false, error: 'invalid_date_format' };
    }
    if (startMs > endMs) {
      return { valid: false, error: 'start_after_end' };
    }
  }

  return { valid: true };
}

/**
 * Queries, filters, sorts, and paginates demo audit log events immutably.
 */
export function queryDemoAuditLogs(
  events: readonly DemoAuditLogEvent[],
  query: AuditLogQuery,
): AuditLogQueryResult {
  const dateRangeValidation = validateAuditDateRange(query.dateFrom, query.dateTo);
  if (!dateRangeValidation.valid) {
    return {
      totalEventsCount: events.length,
      totalFilteredCount: 0,
      totalPages: 0,
      currentPage: 1,
      startIndex: 0,
      endIndex: 0,
      dateRangeValidation,
      items: [],
    };
  }

  const normalizedSearch = query.search.trim().toLowerCase();
  const startMs = query.dateFrom.trim()
    ? Date.parse(`${query.dateFrom.trim()}T00:00:00.000Z`)
    : null;
  const endMs = query.dateTo.trim()
    ? Date.parse(`${query.dateTo.trim()}T23:59:59.999Z`)
    : null;

  const filtered = events.filter((event) => {
    if (query.actorRole !== 'all' && event.actorRole !== query.actorRole) {
      return false;
    }
    if (query.category !== 'all' && event.category !== query.category) {
      return false;
    }
    if (query.status !== 'all' && event.status !== query.status) {
      return false;
    }

    const eventMs = Date.parse(event.timestamp);
    if (startMs !== null && eventMs < startMs) {
      return false;
    }
    if (endMs !== null && eventMs > endMs) {
      return false;
    }

    if (normalizedSearch) {
      const haystacks = [
        event.id,
        event.eventTypeEn,
        event.eventTypeHi,
        event.actorLabel,
        event.affectedEntity,
        event.affectedEntityId,
        event.descriptionEn,
        event.descriptionHi,
      ];
      const matched = haystacks.some((h) => h.toLowerCase().includes(normalizedSearch));
      if (!matched) {
        return false;
      }
    }

    return true;
  });

  const factor = query.sortDir === 'desc' ? -1 : 1;
  const sorted = filtered
    .map((event, idx) => ({ event, idx }))
    .sort((a, b) => {
      const diff = Date.parse(a.event.timestamp) - Date.parse(b.event.timestamp);
      if (diff !== 0) {
        return diff * factor;
      }
      return a.idx - b.idx;
    })
    .map((entry) => entry.event);

  const safePageSize = Math.max(1, Math.floor(query.pageSize));
  const totalFilteredCount = sorted.length;
  const totalPages = totalFilteredCount > 0 ? Math.ceil(totalFilteredCount / safePageSize) : 0;
  const currentPage =
    totalPages > 0 ? Math.min(Math.max(1, Math.floor(query.page)), totalPages) : 1;

  if (totalFilteredCount === 0) {
    return {
      totalEventsCount: events.length,
      totalFilteredCount: 0,
      totalPages: 0,
      currentPage: 1,
      startIndex: 0,
      endIndex: 0,
      dateRangeValidation,
      items: [],
    };
  }

  const sliceStart = (currentPage - 1) * safePageSize;
  const items = sorted.slice(sliceStart, sliceStart + safePageSize);

  return {
    totalEventsCount: events.length,
    totalFilteredCount,
    totalPages,
    currentPage,
    startIndex: sliceStart + 1,
    endIndex: sliceStart + items.length,
    dateRangeValidation,
    items,
  };
}

/**
 * Validates and sanitizes editable frontend-only Platform Settings.
 */
export function validatePlatformSettings(
  input: DemoPlatformSettingsInput,
  base: DemoPlatformSettings = DEFAULT_DEMO_PLATFORM_SETTINGS,
): PlatformSettingsValidationResult {
  const errors: PlatformSettingsFieldError[] = [];

  const displayName = input.platformDisplayName.trim();
  const tagline = input.platformTagline.trim();
  const email = input.supportContactEmail.trim();
  const phone = input.supportContactPhone.trim();
  const timeout = Number(input.sessionTimeoutMinutesInfo);

  if (displayName.length < 2 || displayName.length > 80) {
    errors.push('display_name_invalid');
  }
  if (tagline.length < 4 || tagline.length > 160) {
    errors.push('tagline_invalid');
  }
  if (input.defaultLanguage !== 'en' && input.defaultLanguage !== 'hi') {
    errors.push('default_language_invalid');
  }
  if (!Number.isInteger(timeout) || timeout < 5 || timeout > 120) {
    errors.push('session_timeout_invalid');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    errors.push('support_email_invalid');
  }
  if (phone.length < 6 || phone.length > 40) {
    errors.push('support_phone_invalid');
  }

  if (
    containsForbiddenSensitiveData(displayName) ||
    containsForbiddenSensitiveData(tagline) ||
    containsForbiddenSensitiveData(email) ||
    containsForbiddenSensitiveData(phone)
  ) {
    errors.push('sensitive_data_forbidden');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    sanitized: {
      ...base,
      platformDisplayName: displayName,
      platformTagline: tagline,
      defaultLanguage: input.defaultLanguage,
      sessionTimeoutMinutesInfo: timeout,
      supportContactEmail: email,
      supportContactPhone: phone,
    },
  };
}

/**
 * Validates safe demo profile display fields (Display Name + Contact Display).
 * Rejects empty/out-of-bounds strings and forbidden sensitive credential terms.
 */
export function validateSafeProfileEdit(input: SafeProfileEditInput): SafeProfileValidationResult {
  const errors: SafeProfileValidationError[] = [];
  const displayName = input.displayName.trim();
  const contactDisplay = input.contactDisplay.trim();

  if (displayName.length < 2 || displayName.length > 80) {
    errors.push('display_name_invalid');
  }
  if (contactDisplay.length > 0 && (contactDisplay.length < 6 || contactDisplay.length > 50)) {
    errors.push('contact_display_invalid');
  }
  if (
    containsForbiddenSensitiveData(displayName) ||
    containsForbiddenSensitiveData(contactDisplay)
  ) {
    errors.push('sensitive_data_forbidden');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    sanitized: {
      displayName,
      contactDisplay,
    },
  };
}

export interface CreateSessionAuditEventParams {
  readonly sequenceNumber: number;
  readonly eventTypeEn: string;
  readonly eventTypeHi: string;
  readonly category: DemoAuditEventCategory;
  readonly actorLabel: string;
  readonly actorRole: DemoAuditActorRole;
  readonly affectedEntity: string;
  readonly affectedEntityId: string;
  readonly status: DemoAuditEventStatus;
  readonly descriptionEn: string;
  readonly descriptionHi: string;
  readonly detailsEn: string;
  readonly detailsHi: string;
  readonly timestamp?: string;
}

/**
 * Creates a session-scoped in-memory demo audit log event without persisting to browser storage.
 */
export function createSessionAuditEvent(
  params: CreateSessionAuditEventParams,
): DemoAuditLogEvent {
  const padded = String(params.sequenceNumber).padStart(3, '0');
  return {
    id: `AUD-SESSION-${padded}`,
    eventTypeEn: params.eventTypeEn,
    eventTypeHi: params.eventTypeHi,
    category: params.category,
    actorLabel: params.actorLabel,
    actorRole: params.actorRole,
    affectedEntity: params.affectedEntity,
    affectedEntityId: params.affectedEntityId,
    timestamp: params.timestamp ?? new Date().toISOString(),
    status: params.status,
    descriptionEn: params.descriptionEn,
    descriptionHi: params.descriptionHi,
    detailsEn: params.detailsEn,
    detailsHi: params.detailsHi,
    origin: 'session_demo',
    isDemoRecord: true,
  };
}
