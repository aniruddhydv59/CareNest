import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import {
  Building2,
  ClipboardList,
  FileText,
  Globe,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import { Avatar, Badge, Button, Modal } from '@/components';
import { useCitizenSession, useLanguage } from '@/context';
import { CITIZEN_COPY } from '@/features/citizen/data/citizenCopy';
import { CITIZEN_SETTINGS_COPY } from '@/features/citizen/data/citizenSettingsCopy';
import type {
  CitizenDocument,
  CitizenDocumentCreateInput,
  CitizenDocumentUpdateInput,
  DocumentCategory,
} from '@/features/citizen/data/citizenDocuments';
import {
  INITIAL_VERIFICATION_STATE,
  computeVerificationDeadlineIso,
  type CitizenVerificationState,
} from '@/features/citizen/data/citizenVerification';
import {
  FALLBACK_CITIZEN_PROFILE,
  readCitizenProfileFromState,
  type CitizenDemoProfile,
  type CitizenDemoStoreContext,
  type CitizenFamilyMember,
  type CitizenFamilyMemberInput,
  type CitizenGender,
} from '@/features/citizen/data/citizenDemoState';
import { API_BASE_URL, authApi, citizenApi } from '@/services/api';
import { maskIndianMobile } from '@/features/authentication';
import { useEscapeKey, useFocusTrap } from '@/hooks';
import { cn } from '@/utils';

interface CitizenNavEntry {
  readonly id: string;
  readonly to: string;
  readonly end?: boolean;
  readonly label: string;
  readonly phaseTag?: string;
  readonly icon: typeof LayoutDashboard;
}

/**
 * Isolated Citizen Dashboard Layout (Phase 3.3).
 * Persistent desktop sidebar (lg+), accessible mobile/tablet drawer (< lg), dynamic greeting,
 * EN/HI switcher, and in-memory demo profile context. Contains zero Admin or Super Admin links.
 */
export function CitizenLayout() {
  const { language, setLanguage } = useLanguage();
  const { sessionStatus, markSessionLoggedOut, markSessionExpired } = useCitizenSession();
  const copy = CITIZEN_COPY[language];
  const settingsCopy = CITIZEN_SETTINGS_COPY[language];
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [sessionProfile, setSessionProfile] = useState<CitizenDemoProfile>(() => {
    return readCitizenProfileFromState(location.state) ?? FALLBACK_CITIZEN_PROFILE;
  });
  const [familyMembers, setFamilyMembers] = useState<readonly CitizenFamilyMember[]>([]);
  const [documents, setDocuments] = useState<readonly CitizenDocument[]>([]);
  const [isDocumentsLoading, setIsDocumentsLoading] = useState(true);
  const [nextDocSeq, setNextDocSeq] = useState(1);
  const [verification, setVerification] = useState<CitizenVerificationState>(
    INITIAL_VERIFICATION_STATE,
  );

  const mainRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const isInitialMountRef = useRef(true);
  const trackedObjectUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urlsSet = trackedObjectUrlsRef.current;
    return () => {
      urlsSet.forEach((url) => URL.revokeObjectURL(url));
      urlsSet.clear();
    };
  }, []);

  const mapPaymentStatus = useCallback(
    (raw?: string): CitizenVerificationState['paymentStatus'] => {
      if (
        raw === 'payment_successful' ||
        raw === 'payment_pending' ||
        raw === 'payment_failed'
      ) {
        return raw;
      }
      return 'not_started';
    },
    [],
  );

  const syncVerificationStatus = useCallback(
    (isCancelled?: () => boolean) => {
      return citizenApi.getVerificationStatus().then((res) => {
        if (!isCancelled?.() && res.success && res.data) {
          const v = res.data;
          setVerification({
            paymentStatus: mapPaymentStatus(v.paymentStatus),
            receiptReference: v.receiptReference || null,
            paidAtIso: v.paidAt ? new Date(v.paidAt).toISOString() : null,
            deadlineIso: v.deadlineAt ? new Date(v.deadlineAt).toISOString() : null,
            lastCheckedAtIso: new Date().toISOString(),
            attemptCount: v.attemptCount || 0,
          });
        }
      });
    },
    [mapPaymentStatus],
  );

  // Sync real profile, family members, documents, and verification from MongoDB
  useEffect(() => {
    if (sessionStatus !== 'active') {
      return;
    }
    let cancelled = false;

    citizenApi.getProfile().then((res) => {
      if (!cancelled && res.success && res.data?.profile) {
        const p = res.data.profile;
        setSessionProfile((prev) => ({
          ...prev,
          fullName: p.fullName || prev.fullName,
          mobileNumber: p.mobileNumber || prev.mobileNumber,
          maskedMobile: p.mobileNumber ? maskIndianMobile(p.mobileNumber) : prev.maskedMobile,
          email: p.email || '',
          dateOfBirth: p.dateOfBirth || '',
          gender: (p.gender as CitizenGender) || '',
          stateCode: p.stateCode || '',
          stateLabel: p.stateLabel || '',
          districtCode: p.districtCode || '',
          districtLabel: p.districtLabel || '',
          fullAddress: p.fullAddress || '',
          isFallbackSession: false,
        }));
      }
    });

    citizenApi.getFamilyMembers().then((res) => {
      if (!cancelled && res.success && res.data) {
        const mapped: CitizenFamilyMember[] = res.data.map((m) => ({
          id: m._id || m.id || '',
          fullName: m.fullName,
          relationship: m.relationship,
          dateOfBirth: m.dateOfBirth,
          gender: m.gender as Exclude<CitizenGender, ''>,
          mobileNumber: m.mobileNumber || '',
          email: m.email || '',
        }));
        setFamilyMembers(mapped);
      }
    });

    citizenApi.getDocuments()
      .then((res) => {
        if (!cancelled && res.success && res.data) {
          const mapped: CitizenDocument[] = res.data.map((d) => {
            const docId = d._id || d.id || d.documentId || '';
            const mimeType = d.mimeType || 'application/pdf';
            const uploadedIso = d.createdAt || d.uploadedAt;
            return {
              id: docId,
              name: d.name || d.documentName || 'Document',
              category: d.category as DocumentCategory,
              associatedPersonId: d.associatedPersonId || 'self',
              associatedPersonLabel: d.associatedPersonType === 'family_member' ? 'Family Member' : 'Self',
              description: d.description || '',
              fileName: d.fileName || d.name || 'document.pdf',
              fileSizeBytes: d.fileSizeBytes || 1024,
              mimeType,
              fileKind: mimeType.includes('pdf') ? 'pdf' : 'image',
              objectUrl: docId ? `${API_BASE_URL}/citizen/documents/${encodeURIComponent(docId)}/stream` : null,
              uploadedAt: uploadedIso ? uploadedIso.slice(0, 10) : new Date().toISOString().slice(0, 10),
              status: 'added_demo',
            };
          });
          setDocuments(mapped);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsDocumentsLoading(false);
        }
      });

    void syncVerificationStatus(() => cancelled);

    return () => {
      cancelled = true;
    };
  }, [sessionStatus, syncVerificationStatus]);

  const activeProfile: CitizenDemoProfile = sessionProfile;

  const updateProfile = useCallback(async (nextProfile: CitizenDemoProfile) => {
    const res = await citizenApi.updateProfile({
      fullName: nextProfile.fullName,
      mobileNumber: nextProfile.mobileNumber?.trim() || undefined,
      email: nextProfile.email?.trim() || undefined,
      dateOfBirth: nextProfile.dateOfBirth?.trim() || undefined,
      gender: nextProfile.gender,
      stateCode: nextProfile.stateCode,
      stateLabel: nextProfile.stateLabel,
      districtCode: nextProfile.districtCode,
      districtLabel: nextProfile.districtLabel,
      fullAddress: nextProfile.fullAddress?.trim() || undefined,
    });

    if (res.success) {
      setSessionProfile({
        ...nextProfile,
        fullName: res.data?.profile.fullName || nextProfile.fullName,
        email: res.data?.profile.email ?? nextProfile.email,
        isFallbackSession: false,
      });
      return { success: true };
    }

    return {
      success: false,
      error: res.error || 'Failed to save profile details to server.',
    };
  }, []);

  const addFamilyMember = useCallback(
    async (
      input: CitizenFamilyMemberInput,
    ): Promise<{ success: boolean; member?: CitizenFamilyMember; error?: string }> => {
      const res = await citizenApi.addFamilyMember({
        fullName: input.fullName,
        relationship: input.relationship,
        dateOfBirth: input.dateOfBirth,
        gender: input.gender,
        mobileNumber: input.mobileNumber?.trim() || undefined,
        email: input.email?.trim() || undefined,
      });

      const persistedId = res.data?.id || res.data?._id;
      if (res.success && persistedId) {
        const created: CitizenFamilyMember = {
          id: persistedId,
          fullName: res.data?.fullName ?? input.fullName,
          relationship: res.data?.relationship ?? input.relationship,
          dateOfBirth: res.data?.dateOfBirth ?? input.dateOfBirth,
          gender: (res.data?.gender as Exclude<CitizenGender, ''>) ?? input.gender,
          mobileNumber: res.data?.mobileNumber ?? '',
          email: res.data?.email ?? '',
        };
        setFamilyMembers((prev) => [...prev, created]);
        return { success: true, member: created };
      }

      return {
        success: false,
        error: res.error || 'Failed to save family member to server.',
      };
    },
    [],
  );

  const updateFamilyMember = useCallback(
    async (
      id: string,
      input: CitizenFamilyMemberInput,
    ): Promise<{ success: boolean; error?: string }> => {
      const res = await citizenApi.updateFamilyMember(id, {
        fullName: input.fullName,
        relationship: input.relationship,
        dateOfBirth: input.dateOfBirth,
        gender: input.gender,
        mobileNumber: input.mobileNumber?.trim() || undefined,
        email: input.email?.trim() || undefined,
      });

      if (res.success) {
        setFamilyMembers((prev) =>
          prev.map((member) => (member.id === id ? { id, ...input } : member)),
        );
        return { success: true };
      }

      return {
        success: false,
        error: res.error || 'Failed to update family member on server.',
      };
    },
    [],
  );

  const removeFamilyMember = useCallback((id: string) => {
    setFamilyMembers((prev) => prev.filter((member) => member.id !== id));
    void citizenApi.deleteFamilyMember(id);
  }, []);

  const getFamilyMemberById = useCallback(
    (id: string): CitizenFamilyMember | undefined => {
      return familyMembers.find((member) => member.id === id);
    },
    [familyMembers],
  );

  const addDocument = useCallback(
    (input: CitizenDocumentCreateInput): CitizenDocument => {
      const objectUrl = URL.createObjectURL(input.file);
      trackedObjectUrlsRef.current.add(objectUrl);
      const uploadedAt = new Date().toISOString().slice(0, 10);
      const tempId = `doc-${nextDocSeq}`;
      const created: CitizenDocument = {
        id: tempId,
        name: input.name,
        category: input.category,
        associatedPersonId: input.associatedPersonId,
        associatedPersonLabel: input.associatedPersonLabel,
        description: input.description,
        fileName: input.file.name,
        fileSizeBytes: input.file.size,
        mimeType: input.file.type || 'application/octet-stream',
        fileKind: input.fileKind,
        objectUrl,
        uploadedAt,
        status: input.fileKind === 'unknown' ? 'preview_unavailable' : 'added_demo',
      };
      setNextDocSeq((prev) => prev + 1);
      setDocuments((prev) => [created, ...prev]);

      const isFamilyMember =
        Boolean(input.associatedPersonId) && input.associatedPersonId !== 'self';
      const formData = new FormData();
      formData.append('file', input.file);
      formData.append('name', input.name);
      formData.append('category', input.category);
      formData.append('associatedPersonType', isFamilyMember ? 'family_member' : 'self');
      if (isFamilyMember && input.associatedPersonId) {
        formData.append('associatedPersonId', input.associatedPersonId);
      }
      if (input.description) formData.append('description', input.description);

      void citizenApi
        .uploadDocument(formData)
        .then((res) => {
          if (res.success && res.data) {
            const docId = res.data._id || res.data.id || res.data.documentId;
            if (docId) {
              setDocuments((prev) =>
                prev.map((d) => (d.id === tempId ? { ...d, id: docId, status: 'added_demo' } : d)),
              );
            }
            return;
          }
          URL.revokeObjectURL(objectUrl);
          trackedObjectUrlsRef.current.delete(objectUrl);
          setDocuments((prev) => prev.filter((d) => d.id !== tempId));
        })
        .catch(() => {
          URL.revokeObjectURL(objectUrl);
          trackedObjectUrlsRef.current.delete(objectUrl);
          setDocuments((prev) => prev.filter((d) => d.id !== tempId));
        });

      return created;
    },
    [nextDocSeq],
  );

  const updateDocument = useCallback(
    (id: string, input: CitizenDocumentUpdateInput): boolean => {
      let found = false;
      setDocuments((prev) =>
        prev.map((doc) => {
          if (doc.id !== id) {
            return doc;
          }
          found = true;
          if (input.replacementFile) {
            if (doc.objectUrl) {
              URL.revokeObjectURL(doc.objectUrl);
              trackedObjectUrlsRef.current.delete(doc.objectUrl);
            }
            const nextUrl = URL.createObjectURL(input.replacementFile);
            trackedObjectUrlsRef.current.add(nextUrl);
            const nextKind = input.replacementFileKind ?? 'unknown';
            return {
              ...doc,
              name: input.name,
              category: input.category,
              associatedPersonId: input.associatedPersonId,
              associatedPersonLabel: input.associatedPersonLabel,
              description: input.description,
              fileName: input.replacementFile.name,
              fileSizeBytes: input.replacementFile.size,
              mimeType: input.replacementFile.type || 'application/octet-stream',
              fileKind: nextKind,
              objectUrl: nextUrl,
              uploadedAt: new Date().toISOString().slice(0, 10),
              status: nextKind === 'unknown' ? 'preview_unavailable' : 'added_demo',
            };
          }
          return {
            ...doc,
            name: input.name,
            category: input.category,
            associatedPersonId: input.associatedPersonId,
            associatedPersonLabel: input.associatedPersonLabel,
            description: input.description,
          };
        }),
      );
      return found;
    },
    [],
  );

  const removeDocument = useCallback((id: string) => {
    setDocuments((prev) => {
      const target = prev.find((doc) => doc.id === id);
      if (target?.objectUrl) {
        URL.revokeObjectURL(target.objectUrl);
        trackedObjectUrlsRef.current.delete(target.objectUrl);
      }
      return prev.filter((doc) => doc.id !== id);
    });
    void citizenApi.deleteDocument(id);
  }, []);

  const getDocumentById = useCallback(
    (id: string): CitizenDocument | undefined => {
      return documents.find((doc) => doc.id === id);
    },
    [documents],
  );

  const applyPaymentOutcome = useCallback(
    () => {
      void syncVerificationStatus();
    },
    [syncVerificationStatus],
  );

  const resolvePendingPayment = useCallback((resolution: 'success' | 'failed') => {
    setVerification((prev) => {
      if (prev.paymentStatus !== 'payment_pending') {
        return prev;
      }
      const nowIso = new Date().toISOString();
      if (resolution === 'success') {
        return {
          ...prev,
          paymentStatus: 'payment_successful',
          receiptReference: `CN-SIM-PAY-${String(100000 + prev.attemptCount)}`,
          paidAtIso: nowIso,
          deadlineIso: computeVerificationDeadlineIso(nowIso),
          lastCheckedAtIso: nowIso,
        };
      }
      return {
        ...prev,
        paymentStatus: 'payment_failed',
        receiptReference: null,
        paidAtIso: null,
        deadlineIso: null,
        lastCheckedAtIso: nowIso,
      };
    });
  }, []);

  const clearAllCitizenDemoData = useCallback(() => {
    trackedObjectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    trackedObjectUrlsRef.current.clear();
    setSessionProfile(FALLBACK_CITIZEN_PROFILE);
    setFamilyMembers([]);
    setDocuments([]);
    setNextDocSeq(1);
    setVerification(INITIAL_VERIFICATION_STATE);
  }, []);

  const requestLogoutModal = useCallback(() => {
    setMobileDrawerOpen(false);
    setLogoutModalOpen(true);
  }, []);

  const handleConfirmLogout = useCallback(() => {
    setLogoutModalOpen(false);
    clearAllCitizenDemoData();
    void authApi.logout();
    markSessionLoggedOut();
    void navigate(ROUTES.auth.login, {
      replace: true,
      state: { sessionReason: 'logged_out' },
    });
  }, [clearAllCitizenDemoData, markSessionLoggedOut, navigate]);

  const simulateSessionExpiry = useCallback(() => {
    setMobileDrawerOpen(false);
    setLogoutModalOpen(false);
    clearAllCitizenDemoData();
    markSessionExpired();
    void navigate('/auth/session-expired', { replace: true });
  }, [clearAllCitizenDemoData, markSessionExpired, navigate]);

  const storeContext: CitizenDemoStoreContext = useMemo(
    () => ({
      profile: activeProfile,
      updateProfile,
      familyMembers,
      addFamilyMember,
      updateFamilyMember,
      removeFamilyMember,
      getFamilyMemberById,
      documents,
      isDocumentsLoading,
      addDocument,
      updateDocument,
      removeDocument,
      getDocumentById,
      verification,
      applyPaymentOutcome,
      resolvePendingPayment,
      requestLogoutModal,
      simulateSessionExpiry,
    }),
    [
      activeProfile,
      updateProfile,
      familyMembers,
      addFamilyMember,
      updateFamilyMember,
      removeFamilyMember,
      getFamilyMemberById,
      documents,
      isDocumentsLoading,
      addDocument,
      updateDocument,
      removeDocument,
      getDocumentById,
      verification,
      applyPaymentOutcome,
      resolvePendingPayment,
      requestLogoutModal,
      simulateSessionExpiry,
    ],
  );

  useEscapeKey(mobileDrawerOpen, () => setMobileDrawerOpen(false));
  useFocusTrap(drawerRef, mobileDrawerOpen);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [location.pathname]);

  const displayName = activeProfile.isFallbackSession
    ? copy.fallbackName
    : activeProfile.fullName;

  const navItems: readonly CitizenNavEntry[] = [
    {
      id: 'dashboard',
      to: ROUTES.citizen.dashboard,
      end: true,
      label: copy.navItems.dashboard,
      icon: LayoutDashboard,
    },
    {
      id: 'profile',
      to: '/dashboard/profile',
      label: copy.navItems.profile,
      icon: User,
    },
    {
      id: 'family',
      to: '/dashboard/family',
      label: copy.navItems.family,
      icon: Users,
    },
    {
      id: 'documents',
      to: '/dashboard/documents',
      label: copy.navItems.documents,
      icon: FileText,
    },
    {
      id: 'applications',
      to: '/dashboard/applications',
      label: copy.navItems.applications,
      icon: ClipboardList,
    },
    {
      id: 'schemes',
      to: '/schemes',
      label: copy.navItems.schemes,
      icon: ShieldAlert,
    },
    {
      id: 'hospitals',
      to: '/hospitals',
      label: copy.navItems.hospitals,
      icon: Building2,
    },
    {
      id: 'verification',
      to: '/dashboard/verification',
      label: copy.navItems.verification,
      icon: ShieldCheck,
    },
    {
      id: 'settings',
      to: '/dashboard/settings',
      label: copy.navItems.settings,
      icon: Settings,
    },
  ];

  // Protected-route frontend demo guard: block dashboard routes after logout or simulated expiry.
  if (sessionStatus === 'expired') {
    return <Navigate to="/auth/session-expired" replace />;
  }
  if (sessionStatus === 'logged_out') {
    return (
      <Navigate
        to={ROUTES.auth.login}
        replace
        state={{ sessionReason: 'logged_out' }}
      />
    );
  }

  function renderNavLinks(onItemClick?: () => void) {
    return (
      <ul className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onItemClick}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center justify-between gap-2 rounded-md border-l-4 px-3 py-2 text-sm font-medium transition-colors duration-150',
                    isActive
                      ? 'border-accent-saffron bg-brand-800 text-ink-inverse'
                      : 'border-transparent text-brand-100 hover:bg-brand-800/70 hover:text-ink-inverse',
                  )
                }
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.phaseTag && (
                  <span className="shrink-0 rounded border border-brand-700 bg-brand-800 px-1.5 py-0.5 font-mono text-[10px] font-medium text-brand-200">
                    {item.phaseTag}
                  </span>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="flex min-h-dvh bg-surface-canvas text-ink-primary">
      <a
        href="#citizen-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-inverse"
      >
        {copy.skipToWorkspace}
      </a>

      {/* Desktop persistent sidebar (lg+) */}
      <aside
        aria-label={copy.sidebarNavLabel}
        className="hidden w-64 shrink-0 flex-col border-r border-brand-800 bg-brand-900 text-ink-inverse lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex"
      >
        <div className="border-b border-brand-800 px-4 py-3.5">
          <Link
            to={ROUTES.citizen.dashboard}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-md"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-brand-500 bg-brand-700 text-sm font-bold text-ink-inverse"
            >
              CN
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight text-ink-inverse">CareNest</span>
              <span className="text-xs font-normal text-brand-200">{copy.portalSubtitle}</span>
            </span>
          </Link>
        </div>

        <nav aria-label={copy.sidebarNavLabel} className="flex-1 overflow-y-auto px-3 py-4">
          {renderNavLinks()}
        </nav>

        <div className="space-y-2 border-t border-brand-800 p-3">
          <Link
            to={ROUTES.public.home}
            className="flex min-h-11 items-center gap-2.5 rounded-md px-3 text-sm font-medium text-brand-100 transition-colors duration-150 hover:bg-brand-800 hover:text-ink-inverse"
          >
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.sidebarFooter.publicHome}</span>
          </Link>
          <button
            type="button"
            onClick={requestLogoutModal}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium text-status-danger-border transition-colors duration-150 hover:bg-brand-800 hover:text-ink-inverse"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{settingsCopy.logoutModal.triggerLabel}</span>
          </button>
          <p className="flex items-start gap-1.5 rounded-md border border-brand-800 bg-brand-950/60 px-2.5 py-2 text-[11px] leading-relaxed text-brand-200">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-saffron" aria-hidden="true" />
            <span>{copy.sidebarFooter.isolationNote}</span>
          </p>
        </div>
      </aside>

      {/* Mobile & tablet slide-over drawer (< lg) */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-surface-overlay lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            ref={drawerRef}
            id="citizen-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={copy.mobileNavLabel}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
            className="flex h-full w-72 max-w-[85vw] flex-col border-r border-brand-800 bg-brand-900 text-ink-inverse shadow-modal outline-none"
          >
            <div className="flex items-center justify-between border-b border-brand-800 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-brand-500 bg-brand-700 text-xs font-bold text-ink-inverse"
                >
                  CN
                </span>
                <span className="text-sm font-bold text-ink-inverse">{copy.portalSubtitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label={copy.closeNavLabel}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-brand-100 hover:bg-brand-800 hover:text-ink-inverse"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="border-b border-brand-800 bg-brand-800/50 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Avatar name={displayName} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-inverse">{displayName}</p>
                  <p className="font-mono text-xs text-brand-200 tabular-nums">
                    {activeProfile.maskedMobile}
                  </p>
                </div>
              </div>
            </div>

            <nav aria-label={copy.mobileNavLabel} className="flex-1 overflow-y-auto px-3 py-4">
              {renderNavLinks(() => setMobileDrawerOpen(false))}
            </nav>

            <div className="space-y-1 border-t border-brand-800 p-3">
              <Link
                to={ROUTES.public.home}
                onClick={() => setMobileDrawerOpen(false)}
                className="flex min-h-11 items-center gap-2.5 rounded-md px-3 text-sm font-medium text-brand-100 hover:bg-brand-800 hover:text-ink-inverse"
              >
                <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{copy.sidebarFooter.publicHome}</span>
              </Link>
              <button
                type="button"
                onClick={requestLogoutModal}
                className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium text-status-danger-border hover:bg-brand-800 hover:text-ink-inverse"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{settingsCopy.logoutModal.triggerLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Right column: top header + main + footer */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b-2 border-brand-700 bg-surface-card">
          <div className="portal-accent-strip" aria-hidden="true" />
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-expanded={mobileDrawerOpen}
                aria-controls="citizen-mobile-drawer"
                aria-label={copy.openNavLabel}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface-card text-ink-primary hover:bg-surface-subtle lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-ink-primary sm:text-base">
                    <span className="hidden font-normal text-ink-secondary sm:inline">
                      {copy.greetingPrefix}{' '}
                    </span>
                    {displayName}
                  </p>
                  <Badge variant="info" size="sm" className="hidden sm:inline-flex">
                    {copy.modeBadge}
                  </Badge>
                </div>
                <p className="hidden text-xs text-ink-muted md:block">
                  {copy.profileBadge} ·{' '}
                  <span className="font-mono tabular-nums">{activeProfile.maskedMobile}</span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div
                role="group"
                aria-label={copy.languageGroupLabel}
                className="inline-flex items-center rounded-lg border border-border-strong bg-surface-subtle p-0.5"
              >
                <Globe
                  className="mr-1 ml-2 hidden h-3.5 w-3.5 text-ink-muted sm:block"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  aria-pressed={language === 'en'}
                  onClick={() => setLanguage('en')}
                  className={cn(
                    'inline-flex min-h-10 items-center rounded-md px-2 text-xs font-semibold transition-colors duration-150 sm:px-2.5',
                    language === 'en'
                      ? 'bg-brand-700 text-ink-inverse'
                      : 'text-ink-secondary hover:text-ink-primary',
                  )}
                >
                  EN
                </button>
                <button
                  type="button"
                  lang="hi"
                  aria-pressed={language === 'hi'}
                  onClick={() => setLanguage('hi')}
                  className={cn(
                    'inline-flex min-h-10 items-center rounded-md px-2 text-xs font-semibold transition-colors duration-150 sm:px-2.5',
                    language === 'hi'
                      ? 'bg-brand-700 text-ink-inverse'
                      : 'text-ink-secondary hover:text-ink-primary',
                  )}
                >
                  हिन्दी
                </button>
              </div>

              <div className="hidden items-center gap-2 rounded-lg border border-border-subtle bg-surface-subtle px-2.5 py-1.5 sm:flex">
                <Avatar name={displayName} size="sm" />
                <span className="max-w-28 truncate text-xs font-medium text-ink-primary">
                  {displayName}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main
          ref={mainRef}
          id="citizen-main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8"
        >
          <Outlet context={storeContext} />
        </main>

        <footer className="border-t border-border-subtle bg-surface-card">
          <div className="mx-auto max-w-6xl space-y-1 px-4 py-4 text-xs leading-relaxed text-ink-muted sm:px-6 lg:px-8">
            <p className="font-medium text-ink-secondary">{copy.footerNotice}</p>
            <p>{copy.footerNoGuarantee}</p>
          </div>
        </footer>
      </div>

      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title={settingsCopy.logoutModal.title}
        description={settingsCopy.logoutModal.description}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setLogoutModalOpen(false)}>
              {settingsCopy.logoutModal.cancelButton}
            </Button>
            <Button variant="danger" onClick={handleConfirmLogout}>
              {settingsCopy.logoutModal.confirmButton}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-secondary">
          {settingsCopy.logoutModal.body}
        </p>
      </Modal>
    </div>
  );
}
