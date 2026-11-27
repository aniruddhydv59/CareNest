import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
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
import type { DemoAdminAccountStatus } from '../data/superAdminModel';
import { toggleDemoAdminStatus } from '../data/superAdminUtils';
import { SuperAdminDemoStoreContext } from './superAdminDemoStoreContext';

export interface SuperAdminDemoStoreProviderProps {
  readonly children: ReactNode;
}

/**
 * Single in-memory React state provider for Super Admin Portal demonstration state:
 * - Phase 5.5: Admin Active/Inactive status overrides
 * - Phase 5.6: District + Scheme assignment overrides
 * - Phase 5.7: Session-scoped Demo Audit Logs, Platform Settings, and Super Admin Profile edits
 *
 * Zero localStorage/sessionStorage persistence; unmounts cleanly on logout or session expiry.
 */
export function SuperAdminDemoStoreProvider({ children }: SuperAdminDemoStoreProviderProps) {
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
        MOCK_SUPER_ADMIN_DIRECTORY,
        statusOverrides,
        adminId,
        nextStatus,
      );
      if (!res.ok) {
        return false;
      }
      setStatusOverrides(res.nextOverrides);
      appendSessionAuditEvent({
        eventTypeEn:
          nextStatus === 'active'
            ? 'Admin Account Activated (Demo)'
            : 'Admin Account Deactivated (Demo)',
        eventTypeHi:
          nextStatus === 'active'
            ? 'एडमिन खाता सक्रिय किया गया (डेमो)'
            : 'एडमिन खाता निष्क्रिय किया गया (डेमो)',
        category: 'admin_status',
        actorLabel: superAdminProfile.superAdminCode,
        actorRole: 'super_admin',
        affectedEntity: res.updatedAdmin.displayName,
        affectedEntityId: res.updatedAdmin.adminCode,
        status: 'completed',
        descriptionEn: `Temporary demo status changed to ${nextStatus === 'active' ? 'Active' : 'Inactive'} for ${res.updatedAdmin.adminCode}.`,
        descriptionHi: `${res.updatedAdmin.adminCode} के लिए अस्थायी डेमो स्थिति ${nextStatus === 'active' ? 'सक्रिय' : 'निष्क्रिय'} की गई।`,
        detailsEn:
          'Recorded in React memory only for this Super Admin session; resets on logout or session expiry.',
        detailsHi:
          'केवल इस सुपर एडमिन सत्र के लिए React मेमोरी में दर्ज; लॉग आउट या सत्र समाप्ति पर रीसेट हो जाएगा।',
      });
      return true;
    },
    [statusOverrides, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const addAdminDistrict = useCallback(
    (params: AddDistrictParams): AssignmentMutationResult => {
      const res = addDistrictToAdmin(
        MOCK_SUPER_ADMIN_DIRECTORY,
        statusOverrides,
        assignmentOverrides,
        params,
      );
      if (res.ok) {
        setAssignmentOverrides(res.nextOverrides);
        const hasOverlap = res.overlapsConfirmed.length > 0;
        appendSessionAuditEvent({
          eventTypeEn: hasOverlap
            ? 'District Added with Confirmed Overlap (Demo)'
            : 'District Assignment Added (Demo)',
          eventTypeHi: hasOverlap
            ? 'पुष्ट ओवरलैप के साथ जिला जोड़ा गया (डेमो)'
            : 'जिला असाइनमेंट जोड़ा गया (डेमो)',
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
    [statusOverrides, assignmentOverrides, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const removeAdminDistrict = useCallback(
    (params: RemoveDistrictParams): AssignmentMutationResult => {
      const res = removeDistrictFromAdmin(
        MOCK_SUPER_ADMIN_DIRECTORY,
        statusOverrides,
        assignmentOverrides,
        params,
      );
      if (res.ok) {
        setAssignmentOverrides(res.nextOverrides);
        appendSessionAuditEvent({
          eventTypeEn: 'District Assignment Removed (Demo)',
          eventTypeHi: 'जिला असाइनमेंट हटाया गया (डेमो)',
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
    [statusOverrides, assignmentOverrides, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const addAdminScheme = useCallback(
    (params: AddSchemeParams): AssignmentMutationResult => {
      const res = addSchemeToAdmin(
        MOCK_SUPER_ADMIN_DIRECTORY,
        statusOverrides,
        assignmentOverrides,
        params,
      );
      if (res.ok) {
        setAssignmentOverrides(res.nextOverrides);
        const hasOverlap = res.overlapsConfirmed.length > 0;
        appendSessionAuditEvent({
          eventTypeEn: hasOverlap
            ? 'Scheme Added with Confirmed Overlap (Demo)'
            : 'Scheme Assignment Added (Demo)',
          eventTypeHi: hasOverlap
            ? 'पुष्ट ओवरलैप के साथ योजना जोड़ी गई (डेमो)'
            : 'योजना असाइनमेंट जोड़ा गया (डेमो)',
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
            : 'Added from owner-approved / demo scheme catalog in memory only.',
          detailsHi: hasOverlap
            ? 'सुपर एडमिन ने साझा ओवरलैप की स्पष्ट पुष्टि की।'
            : 'केवल मेमोरी में स्वीकृत योजना सूची से जोड़ा गया।',
        });
      }
      return res;
    },
    [statusOverrides, assignmentOverrides, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const removeAdminScheme = useCallback(
    (params: RemoveSchemeParams): AssignmentMutationResult => {
      const res = removeSchemeFromAdmin(
        MOCK_SUPER_ADMIN_DIRECTORY,
        statusOverrides,
        assignmentOverrides,
        params,
      );
      if (res.ok) {
        setAssignmentOverrides(res.nextOverrides);
        appendSessionAuditEvent({
          eventTypeEn: 'Scheme Assignment Removed (Demo)',
          eventTypeHi: 'योजना असाइनमेंट हटाया गया (डेमो)',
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
    [statusOverrides, assignmentOverrides, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const updatePlatformSettings = useCallback(
    (input: DemoPlatformSettingsInput): PlatformSettingsValidationResult => {
      const result = validatePlatformSettings(input, platformSettings);
      if (result.valid) {
        setPlatformSettings(result.sanitized);
        appendSessionAuditEvent({
          eventTypeEn: 'Platform Settings Updated (Demo)',
          eventTypeHi: 'प्लेटफ़ॉर्म सेटिंग्स अपडेट की गईं (डेमो)',
          category: 'settings',
          actorLabel: superAdminProfile.superAdminCode,
          actorRole: 'super_admin',
          affectedEntity: result.sanitized.platformDisplayName,
          affectedEntityId: 'CFG-DEMO-PLATFORM',
          status: 'completed',
          descriptionEn: `Demo platform settings saved in memory (Default language: ${result.sanitized.defaultLanguage.toUpperCase()}).`,
          descriptionHi: `मेमोरी में डेमो प्लेटफ़ॉर्म सेटिंग्स सहेजी गईं (डिफ़ॉल्ट भाषा: ${result.sanitized.defaultLanguage.toUpperCase()})।`,
          detailsEn:
            'Frontend-only demonstration settings updated. Zero persistence to browser storage or backend services.',
          detailsHi:
            'केवल फ्रंटएंड डेमो सेटिंग्स अपडेट की गईं। ब्राउज़र स्टोरेज में कुछ भी सहेजा नहीं गया।',
        });
      }
      return result;
    },
    [platformSettings, appendSessionAuditEvent, superAdminProfile.superAdminCode],
  );

  const resetPlatformSettings = useCallback(() => {
    setPlatformSettings(DEFAULT_DEMO_PLATFORM_SETTINGS);
    appendSessionAuditEvent({
      eventTypeEn: 'Platform Settings Reset to Defaults (Demo)',
      eventTypeHi: 'प्लेटफ़ॉर्म सेटिंग्स डिफ़ॉल्ट पर रीसेट की गईं (डेमो)',
      category: 'settings',
      actorLabel: superAdminProfile.superAdminCode,
      actorRole: 'super_admin',
      affectedEntity: DEFAULT_DEMO_PLATFORM_SETTINGS.platformDisplayName,
      affectedEntityId: 'CFG-DEMO-DEFAULT',
      status: 'info',
      descriptionEn: 'Temporary demo platform settings restored to immutable defaults.',
      descriptionHi: 'अस्थायी डेमो प्लेटफ़ॉर्म सेटिंग्स अपरिवर्तनीय डिफ़ॉल्ट पर पुनर्स्थापित की गईं।',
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
        appendSessionAuditEvent({
          eventTypeEn: 'Super Admin Profile Updated (Demo)',
          eventTypeHi: 'सुपर एडमिन प्रोफ़ाइल अपडेट की गई (डेमो)',
          category: 'profile',
          actorLabel: superAdminProfile.superAdminCode,
          actorRole: 'super_admin',
          affectedEntity: result.sanitized.displayName,
          affectedEntityId: superAdminProfile.superAdminCode,
          status: 'completed',
          descriptionEn: 'Safe demo display fields updated for Super Admin profile.',
          descriptionHi: 'सुपर एडमिन प्रोफ़ाइल के लिए सुरक्षित डेमो प्रदर्शन फ़ील्ड अपडेट किए गए।',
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
