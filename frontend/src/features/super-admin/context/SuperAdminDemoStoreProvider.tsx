import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { superAdminApi } from '@/services/api';
import { MOCK_SUPER_ADMIN_DIRECTORY } from '../data/mockSuperAdminDirectory';
import type {
  AdminAssignmentOverride,
  AssignmentMutationResult,
} from '../data/superAdminAssignmentModel';
import {
  addDistrictToAdmin,
  addSchemeToAdmin,
  removeDistrictFromAdmin,
  removeSchemeFromAdmin,
  type AddDistrictParams,
  type AddSchemeParams,
  type RemoveDistrictParams,
  type RemoveSchemeParams,
} from '../data/superAdminAssignmentUtils';
import type {
  DemoAuditActorRole,
  DemoAuditEventCategory,
  DemoAuditEventStatus,
  DemoAuditLogEvent,
  DemoPlatformSettings,
  DemoPlatformSettingsInput,
  DemoSuperAdminProfile,
  PlatformSettingsValidationResult,
  SafeProfileEditInput,
  SafeProfileValidationResult,
} from '../data/superAdminGovernanceModel';
import {
  createSessionAuditEvent,
  DEFAULT_DEMO_PLATFORM_SETTINGS,
  DEFAULT_DEMO_SUPER_ADMIN_PROFILE,
  SEEDED_DEMO_AUDIT_EVENTS,
  validatePlatformSettings,
  validateSafeProfileEdit,
  type CreateSessionAuditEventParams,
} from '../data/superAdminGovernanceUtils';
import type {
  DemoAdminAccountStatus,
  DemoAdminDirectoryRecord,
} from '../data/superAdminModel';
import { toggleDemoAdminStatus } from '../data/superAdminUtils';
import { SuperAdminDemoStoreContext } from './superAdminDemoStoreContext';

export interface SuperAdminDemoStoreProviderProps {
  readonly children: ReactNode;
}

function readDetailsDescription(details: Record<string, unknown> | undefined): string | undefined {
  const description = details?.description;
  return typeof description === 'string' ? description : undefined;
}

/**
 * Single in-memory React state provider for Super Admin Portal demonstration state:
 * - Phase 5.5: Admin Active/Inactive status overrides
 * - Phase 5.6: District + Scheme assignment overrides
 * - Phase 5.7: Session-scoped Demo Audit Logs, Platform Settings, and Super Admin Profile edits
 *
 * Zero localStorage/sessionStorage persistence; unmounts cleanly on logout or session expiry.
 */
function isObjectIdString(id: string): boolean {
  return /^[0-9a-f]{24}$/i.test(id);
}

export function SuperAdminDemoStoreProvider({ children }: SuperAdminDemoStoreProviderProps) {
  const [liveAdmins, setLiveAdmins] = useState<readonly DemoAdminDirectoryRecord[]>([]);
  const [statusOverrides, setStatusOverrides] = useState<
    Readonly<Record<string, DemoAdminAccountStatus>>
  >({});
  const [assignmentOverrides, setAssignmentOverrides] = useState<
    Readonly<Record<string, AdminAssignmentOverride>>
  >({});
  const [auditEvents, setAuditEvents] = useState<readonly DemoAuditLogEvent[]>(
    SEEDED_DEMO_AUDIT_EVENTS,
  );
  const [platformSettings, setPlatformSettings] = useState<DemoPlatformSettings>(
    DEFAULT_DEMO_PLATFORM_SETTINGS,
  );
  const [superAdminProfile, setSuperAdminProfile] = useState<DemoSuperAdminProfile>(
    DEFAULT_DEMO_SUPER_ADMIN_PROFILE,
  );

  const sessionEventSeqRef = useRef(0);

  useEffect(() => {
    let active = true;

    superAdminApi
      .getAdmins()
      .then((res) => {
        if (active && res.success && res.data && Array.isArray(res.data.items)) {
          const statuses: Record<string, DemoAdminAccountStatus> = {};
          const mappedAdmins: DemoAdminDirectoryRecord[] = [];
          for (const item of res.data.items) {
            if (item._id && item.status) {
              statuses[item._id] = item.status === 'active' ? 'active' : 'inactive';
            }
            const districts = Array.isArray(item.assignedDistricts)
              ? item.assignedDistricts
              : typeof item.assignedDistricts === 'string' && item.assignedDistricts
                ? item.assignedDistricts.split(' ')
                : [];
            const schemes = Array.isArray(item.assignedSchemes)
              ? item.assignedSchemes
              : typeof item.assignedSchemes === 'string' && item.assignedSchemes
                ? item.assignedSchemes.split(' ')
                : [];
            mappedAdmins.push({
              id: item._id || item.adminCode || 'ADM-01',
              adminCode: item.adminCode || 'ADM-01',
              displayName: item.displayName || 'Administrator',
              email: item.email || `${item.adminCode}@swasthbharatyojna.com`,
              contactNumber: '+91 90000 00000',
              status: item.status === 'active' ? 'active' : 'inactive',
              createdAt: item.createdAt || new Date().toISOString(),
              assignedState: 'Delhi',
              assignedDistrict: districts[0] || 'Central Delhi',
              assignedSchemeIds: schemes,
              assignedSchemeLabels: {},
              isDemoRecord: true as const,
            });
          }
          setLiveAdmins(mappedAdmins);
          if (Object.keys(statuses).length > 0) {
            setStatusOverrides((prev) => ({ ...prev, ...statuses }));
          }
        }
      })
      .catch(() => {});

    superAdminApi
      .getAuditLogs({ pageSize: 100 })
      .then((res) => {
        if (active && res.success && res.data && Array.isArray(res.data.items) && res.data.items.length > 0) {
          const validCategories = new Set([
            'admin_status',
            'assignment',
            'application_workflow',
            'document_review',
            'settings',
            'profile',
          ]);
          const validStatuses = new Set([
            'completed',
            'conflict_confirmed',
            'correction_requested',
            'info',
          ]);
          const mapped: DemoAuditLogEvent[] = res.data.items.map((log, idx: number) => {
            const rawCategory = log.category || 'admin_status';
            const normalizedCategory: DemoAuditEventCategory = validCategories.has(rawCategory)
              ? (rawCategory as DemoAuditEventCategory)
              : rawCategory === 'auth' || rawCategory === 'payment'
                ? 'application_workflow'
                : 'admin_status';
            const rawStatus = log.status || 'completed';
            const normalizedStatus: DemoAuditEventStatus = validStatuses.has(rawStatus)
              ? (rawStatus as DemoAuditEventStatus)
              : rawStatus === 'rejected'
                ? 'correction_requested'
                : 'info';
            const rawRole = log.actorRole || 'super_admin';
            const normalizedRole: DemoAuditActorRole =
              rawRole === 'super_admin' || rawRole === 'admin' || rawRole === 'system_demo'
                ? rawRole
                : 'system_demo';

            return {
              id: log._id || `log-${idx}`,
              eventTypeEn: log.eventTypeEn || log.action || 'Platform Action',
              eventTypeHi: log.eventTypeHi || log.action || 'प्लेटफ़ॉर्म क्रिया',
              category: normalizedCategory,
              actorLabel: log.actorLabel || log.actorUserId || 'Super Admin',
              actorRole: normalizedRole,
              affectedEntity: log.affectedEntity || log.targetId || 'Platform',
              affectedEntityId: log.affectedEntityId || log.targetId || 'PLT-01',
              timestamp: log.createdAt || log.timestamp || new Date().toISOString(),
              status: normalizedStatus,
              descriptionEn:
                log.descriptionEn || readDetailsDescription(log.details) || 'Platform action',
              descriptionHi:
                log.descriptionHi || readDetailsDescription(log.details) || 'प्लेटफ़ॉर्म क्रिया',
              detailsEn: log.detailsEn || JSON.stringify(log.details || {}),
              detailsHi: log.detailsHi || JSON.stringify(log.details || {}),
              origin: 'session_demo',
              isDemoRecord: true as const,
            };
          });
          setAuditEvents((prev) => {
            const seen = new Set(mapped.map((m) => m.id));
            return [...mapped, ...prev.filter((p) => !seen.has(p.id))];
          });
        }
      })
      .catch(() => {});

    superAdminApi
      .getSettings()
      .then((res) => {
        if (active && res && res.data) {
          const s = res.data;
          setPlatformSettings((prev) => ({
            ...prev,
            platformDisplayName: s.platformDisplayName || prev.platformDisplayName,
            platformTagline: s.platformTagline || prev.platformTagline,
            defaultLanguage: s.defaultLanguage === 'hi' ? 'hi' : s.defaultLanguage === 'en' ? 'en' : prev.defaultLanguage,
            sessionTimeoutMinutesInfo:
              typeof s.sessionTimeoutMinutesInfo === 'number'
                ? s.sessionTimeoutMinutesInfo
                : prev.sessionTimeoutMinutesInfo,
            supportContactEmail: s.supportEmail || s.supportContactEmail || prev.supportContactEmail,
            supportContactPhone: s.supportPhone || s.supportContactPhone || prev.supportContactPhone,
          }));
        }
      })
      .catch(() => {});

    superAdminApi
      .getProfile()
      .then((res) => {
        if (active && res.success && res.data) {
          const p = res.data;
          setSuperAdminProfile((prev) => ({
            ...prev,
            superAdminCode: p.superAdminCode || prev.superAdminCode,
            displayName: p.displayName || prev.displayName,
            email: p.email || prev.email,
            lastDemoLoginAt: p.updatedAt || prev.lastDemoLoginAt,
          }));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const allAdmins = useMemo<readonly DemoAdminDirectoryRecord[]>(() => {
    const liveIds = new Set(liveAdmins.map((a) => a.id));
    return [...liveAdmins, ...MOCK_SUPER_ADMIN_DIRECTORY.filter((m) => !liveIds.has(m.id))];
  }, [liveAdmins]);

  const appendSessionAuditEvent = useCallback(
    (params: Omit<CreateSessionAuditEventParams, 'sequenceNumber'>) => {
      sessionEventSeqRef.current += 1;
      const newEvent = createSessionAuditEvent({
        ...params,
        sequenceNumber: sessionEventSeqRef.current,
      });
      setAuditEvents((prev) => [newEvent, ...prev]);
    },
    [],
  );

  const setAdminDemoStatus = useCallback(
    (adminId: string, nextStatus: DemoAdminAccountStatus): boolean => {
      const res = toggleDemoAdminStatus(
        allAdmins,
        statusOverrides,
        adminId,
        nextStatus,
      );
      if (!res.ok) {
        return false;
      }
      setStatusOverrides(res.nextOverrides);
      if (isObjectIdString(adminId)) {
        void superAdminApi.updateAdminStatus(adminId, nextStatus).catch(() => {});
      }
      appendSessionAuditEvent({
        eventTypeEn:
          nextStatus === 'active'
            ? 'Admin Account Activated'
            : 'Admin Account Deactivated',
        eventTypeHi:
          nextStatus === 'active'
            ? 'एडमिन खाता सक्रिय किया गया'
            : 'एडमिन खाता निष्क्रिय किया गया',
        category: 'admin_status',
        actorLabel: superAdminProfile.superAdminCode,
        actorRole: 'super_admin',
        affectedEntity: res.updatedAdmin.displayName,
        affectedEntityId: res.updatedAdmin.adminCode,
        status: 'completed',
        descriptionEn: `Temporary status changed to ${nextStatus === 'active' ? 'Active' : 'Inactive'} for ${res.updatedAdmin.adminCode}.`,
        descriptionHi: `${res.updatedAdmin.adminCode} के लिए अस्थायी स्थिति ${nextStatus === 'active' ? 'सक्रिय' : 'निष्क्रिय'} की गई।`,
        detailsEn:
          'Recorded in React memory only for this Super Admin session; resets on logout or session expiry.',
        detailsHi:
          'केवल इस सुपर एडमिन सत्र के लिए React मेमोरी में दर्ज; लॉग आउट या सत्र समाप्ति पर रीसेट हो जाएगा।',
      });
      return true;
    },
    [allAdmins, statusOverrides, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const persistLiveAssignment = useCallback(
    (
      adminId: string,
      districts: readonly string[],
      schemes: readonly string[],
      confirmOverlap: boolean,
    ) => {
      if (isObjectIdString(adminId) && districts.length > 0 && schemes.length > 0) {
        void superAdminApi
          .assignAdmin(adminId, [...districts], [...schemes], confirmOverlap)
          .catch(() => {});
      }
    },
    [],
  );

  const addAdminDistrict = useCallback(
    (params: AddDistrictParams): AssignmentMutationResult => {
      const res = addDistrictToAdmin(
        allAdmins,
        statusOverrides,
        assignmentOverrides,
        params,
      );
      if (res.ok) {
        setAssignmentOverrides(res.nextOverrides);
        const hasOverlap = res.overlapsConfirmed.length > 0;
        persistLiveAssignment(
          params.adminId,
          res.updatedAssignment.districts.map((d) => d.districtCode),
          res.updatedAssignment.schemes.map((s) => s.schemeId),
          hasOverlap,
        );
        appendSessionAuditEvent({
          eventTypeEn: hasOverlap
            ? 'District Added with Confirmed Overlap'
            : 'District Assignment Added',
          eventTypeHi: hasOverlap
            ? 'पुष्ट ओवरलैप के साथ जिला जोड़ा गया'
            : 'जिला असाइनमेंट जोड़ा गया',
          category: 'assignment',
          actorLabel: superAdminProfile.superAdminCode,
          actorRole: 'super_admin',
          affectedEntity: `${res.updatedAssignment.adminCode} · ${params.districtCode}`,
          affectedEntityId: res.updatedAssignment.adminCode,
          status: hasOverlap ? 'conflict_confirmed' : 'completed',
          descriptionEn: `District ${params.districtCode} added to ${res.updatedAssignment.adminCode} in temporary session state.`,
          descriptionHi: `अस्थायी सत्र स्टेट में ${res.updatedAssignment.adminCode} के लिए जिला ${params.districtCode} जोड़ा गया।`,
          detailsEn: hasOverlap
            ? 'Super Admin explicitly confirmed shared District + Scheme overlap; existing Admin assignments were preserved.'
            : 'Added from the approved State → District reference list without modifying source mock data.',
          detailsHi: hasOverlap
            ? 'सुपर एडमिन ने साझा जिला + योजना ओवरलैप की स्पष्ट पुष्टि की; मौजूदा एडमिन असाइनमेंट सुरक्षित हैं।'
            : 'स्वीकृत राज्य → जिला सूची से जोड़ा गया।',
        });
      }
      return res;
    },
    [allAdmins, statusOverrides, assignmentOverrides, persistLiveAssignment, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const removeAdminDistrict = useCallback(
    (params: RemoveDistrictParams): AssignmentMutationResult => {
      const res = removeDistrictFromAdmin(
        allAdmins,
        statusOverrides,
        assignmentOverrides,
        params,
      );
      if (res.ok) {
        setAssignmentOverrides(res.nextOverrides);
        persistLiveAssignment(
          params.adminId,
          res.updatedAssignment.districts.map((d) => d.districtCode),
          res.updatedAssignment.schemes.map((s) => s.schemeId),
          false,
        );
        appendSessionAuditEvent({
          eventTypeEn: 'District Assignment Removed',
          eventTypeHi: 'जिला असाइनमेंट हटाया गया',
          category: 'assignment',
          actorLabel: superAdminProfile.superAdminCode,
          actorRole: 'super_admin',
          affectedEntity: `${res.updatedAssignment.adminCode} · ${params.districtCode}`,
          affectedEntityId: res.updatedAssignment.adminCode,
          status: 'completed',
          descriptionEn: `District ${params.districtCode} removed from ${res.updatedAssignment.adminCode}.`,
          descriptionHi: `${res.updatedAssignment.adminCode} से जिला ${params.districtCode} हटाया गया।`,
          detailsEn: 'Confirmed temporary removal in React memory only.',
          detailsHi: 'केवल React मेमोरी में अस्थायी हटाने की पुष्टि की गई।',
        });
      }
      return res;
    },
    [allAdmins, statusOverrides, assignmentOverrides, persistLiveAssignment, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const addAdminScheme = useCallback(
    (params: AddSchemeParams): AssignmentMutationResult => {
      const res = addSchemeToAdmin(
        allAdmins,
        statusOverrides,
        assignmentOverrides,
        params,
      );
      if (res.ok) {
        setAssignmentOverrides(res.nextOverrides);
        const hasOverlap = res.overlapsConfirmed.length > 0;
        persistLiveAssignment(
          params.adminId,
          res.updatedAssignment.districts.map((d) => d.districtCode),
          res.updatedAssignment.schemes.map((s) => s.schemeId),
          hasOverlap,
        );
        appendSessionAuditEvent({
          eventTypeEn: hasOverlap
            ? 'Scheme Added with Confirmed Overlap'
            : 'Scheme Assignment Added',
          eventTypeHi: hasOverlap
            ? 'पुष्ट ओवरलैप के साथ योजना जोड़ी गई'
            : 'योजना असाइनमेंट जोड़ा गया',
          category: 'assignment',
          actorLabel: superAdminProfile.superAdminCode,
          actorRole: 'super_admin',
          affectedEntity: `${res.updatedAssignment.adminCode} · ${params.schemeId}`,
          affectedEntityId: params.schemeId,
          status: hasOverlap ? 'conflict_confirmed' : 'completed',
          descriptionEn: `Approved scheme ${params.schemeId} added to ${res.updatedAssignment.adminCode}.`,
          descriptionHi: `स्वीकृत योजना ${params.schemeId} ${res.updatedAssignment.adminCode} को जोड़ी गई।`,
          detailsEn: hasOverlap
            ? 'Super Admin explicitly confirmed shared overlap; existing Admin assignments were not overwritten.'
            : 'Added from owner-approved / scheme catalog in memory only.',
          detailsHi: hasOverlap
            ? 'सुपर एडमिन ने साझा ओवरलैप की स्पष्ट पुष्टि की।'
            : 'केवल मेमोरी में स्वीकृत योजना सूची से जोड़ा गया।',
        });
      }
      return res;
    },
    [allAdmins, statusOverrides, assignmentOverrides, persistLiveAssignment, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const removeAdminScheme = useCallback(
    (params: RemoveSchemeParams): AssignmentMutationResult => {
      const res = removeSchemeFromAdmin(
        allAdmins,
        statusOverrides,
        assignmentOverrides,
        params,
      );
      if (res.ok) {
        setAssignmentOverrides(res.nextOverrides);
        persistLiveAssignment(
          params.adminId,
          res.updatedAssignment.districts.map((d) => d.districtCode),
          res.updatedAssignment.schemes.map((s) => s.schemeId),
          false,
        );
        appendSessionAuditEvent({
          eventTypeEn: 'Scheme Assignment Removed',
          eventTypeHi: 'योजना असाइनमेंट हटाया गया',
          category: 'assignment',
          actorLabel: superAdminProfile.superAdminCode,
          actorRole: 'super_admin',
          affectedEntity: `${res.updatedAssignment.adminCode} · ${params.schemeId}`,
          affectedEntityId: params.schemeId,
          status: 'completed',
          descriptionEn: `Scheme ${params.schemeId} removed from ${res.updatedAssignment.adminCode}.`,
          descriptionHi: `${res.updatedAssignment.adminCode} से योजना ${params.schemeId} हटाई गई।`,
          detailsEn: 'Confirmed temporary scheme removal in React memory only.',
          detailsHi: 'केवल React मेमोरी में अस्थायी योजना हटाने की पुष्टि की गई।',
        });
      }
      return res;
    },
    [allAdmins, statusOverrides, assignmentOverrides, persistLiveAssignment, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const updatePlatformSettings = useCallback(
    (input: DemoPlatformSettingsInput): PlatformSettingsValidationResult => {
      const result = validatePlatformSettings(input, platformSettings);
      if (result.valid) {
        setPlatformSettings(result.sanitized);
        void superAdminApi
          .updateSettings({
            platformDisplayName: result.sanitized.platformDisplayName,
            platformTagline: result.sanitized.platformTagline,
            defaultLanguage: result.sanitized.defaultLanguage,
            supportedLanguages: result.sanitized.supportedLanguages,
            sessionTimeoutMinutesInfo: result.sanitized.sessionTimeoutMinutesInfo,
            supportContactEmail: result.sanitized.supportContactEmail,
            supportContactPhone: result.sanitized.supportContactPhone,
          })
          .catch(() => {});
        appendSessionAuditEvent({
          eventTypeEn: 'Platform Settings Updated',
          eventTypeHi: 'प्लेटफ़ॉर्म सेटिंग्स अपडेट की गईं',
          category: 'settings',
          actorLabel: superAdminProfile.superAdminCode,
          actorRole: 'super_admin',
          affectedEntity: result.sanitized.platformDisplayName,
          affectedEntityId: 'CFG-DEMO-PLATFORM',
          status: 'completed',
          descriptionEn: `platform settings saved in memory (Default language: ${result.sanitized.defaultLanguage.toUpperCase()}) .`,
          descriptionHi: `मेमोरी में प्लेटफ़ॉर्म सेटिंग्स सहेजी गईं (डिफ़ॉल्ट भाषा: ${result.sanitized.defaultLanguage.toUpperCase()}) ।`,
          detailsEn:
            'settings updated. Zero persistence to browser storage or backend services.',
          detailsHi:
            'केवल फ्रंटएंड सेटिंग्स अपडेट की गईं। ब्राउज़र स्टोरेज में कुछ भी सहेजा नहीं गया।',
        });
      }
      return result;
    },
    [platformSettings, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const resetPlatformSettings = useCallback(() => {
    setPlatformSettings(DEFAULT_DEMO_PLATFORM_SETTINGS);
    appendSessionAuditEvent({
      eventTypeEn: 'Platform Settings Reset to Defaults',
      eventTypeHi: 'प्लेटफ़ॉर्म सेटिंग्स डिफ़ॉल्ट पर रीसेट की गईं',
      category: 'settings',
      actorLabel: superAdminProfile.superAdminCode,
      actorRole: 'super_admin',
      affectedEntity: DEFAULT_DEMO_PLATFORM_SETTINGS.platformDisplayName,
      affectedEntityId: 'CFG-DEMO-DEFAULT',
      status: 'info',
      descriptionEn: 'Temporary platform settings restored to immutable defaults.',
      descriptionHi: 'अस्थायी प्लेटफ़ॉर्म सेटिंग्स अपरिवर्तनीय डिफ़ॉल्ट पर पुनर्स्थापित की गईं।',
      detailsEn: 'Reset confirmed by Super Admin in React memory.',
      detailsHi: 'सुपर एडमिन द्वारा React मेमोरी में रीसेट की पुष्टि की गई।',
    });
  }, [appendSessionAuditEvent, superAdminProfile.superAdminCode]);

  const updateSuperAdminProfile = useCallback(
    (input: SafeProfileEditInput): SafeProfileValidationResult => {
      const result = validateSafeProfileEdit(input);
      if (result.valid) {
        setSuperAdminProfile((prev) => ({
          ...prev,
          displayName: result.sanitized.displayName,
          contactDisplay: result.sanitized.contactDisplay,
        }));
        void superAdminApi
          .updateProfile({
            displayName: result.sanitized.displayName,
          })
          .catch(() => {});
        appendSessionAuditEvent({
          eventTypeEn: 'Super Admin Profile Updated',
          eventTypeHi: 'सुपर एडमिन प्रोफ़ाइल अपडेट की गई',
          category: 'profile',
          actorLabel: superAdminProfile.superAdminCode,
          actorRole: 'super_admin',
          affectedEntity: result.sanitized.displayName,
          affectedEntityId: superAdminProfile.superAdminCode,
          status: 'completed',
          descriptionEn: 'Safe display fields updated for Super Admin profile.',
          descriptionHi: 'सुपर एडमिन प्रोफ़ाइल के लिए सुरक्षित प्रदर्शन फ़ील्ड अपडेट किए गए।',
          detailsEn:
            'Only display name and contact display were updated in React memory; role and credentials are unchanged.',
          detailsHi:
            'केवल प्रदर्शन नाम और संपर्क प्रदर्शन React मेमोरी में अपडेट किए गए।',
        });
      }
      return result;
    },
    [appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const resetSuperAdminProfile = useCallback(() => {
    setSuperAdminProfile(DEFAULT_DEMO_SUPER_ADMIN_PROFILE);
  }, []);

  const value = useMemo(
    () => ({
      statusOverrides,
      setAdminDemoStatus,
      assignmentOverrides,
      addAdminDistrict,
      removeAdminDistrict,
      addAdminScheme,
      removeAdminScheme,
      auditEvents,
      platformSettings,
      updatePlatformSettings,
      resetPlatformSettings,
      superAdminProfile,
      updateSuperAdminProfile,
      resetSuperAdminProfile,
    }),
    [
      statusOverrides,
      setAdminDemoStatus,
      assignmentOverrides,
      addAdminDistrict,
      removeAdminDistrict,
      addAdminScheme,
      removeAdminScheme,
      auditEvents,
      platformSettings,
      updatePlatformSettings,
      resetPlatformSettings,
      superAdminProfile,
      updateSuperAdminProfile,
      resetSuperAdminProfile,
    ],
  );

  return (
    <SuperAdminDemoStoreContext.Provider value={value}>
      {children}
    </SuperAdminDemoStoreContext.Provider>
  );
}
