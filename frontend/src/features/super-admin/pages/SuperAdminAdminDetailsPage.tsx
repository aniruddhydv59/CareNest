import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { superAdminApi } from '@/services/api';
import { ArrowLeft, UserCheck, UserMinus } from 'lucide-react';
import { Alert, Badge, Button, EmptyState, LoadingState, Modal, Section } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { AdminAssignmentManager } from '../components/AdminAssignmentManager';
import { useSuperAdminDemoStore } from '../context/superAdminDemoStoreContext';
import type { ApprovedAssignableScheme } from '../data/superAdminAssignmentModel';
import { SUPER_ADMIN_COPY } from '../data/superAdminCopy';
import type {
  DemoAdminAccountStatus,
  DemoAdminDirectoryRecord,
} from '../data/superAdminModel';
import { resolveAdminById } from '../data/superAdminUtils';

export interface SuperAdminAdminDetailsPageProps {
  readonly admins?: readonly DemoAdminDirectoryRecord[];
}

function formatDateTime(isoTimestamp: string, language: SupportedLanguage): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(parsed);
}

/**
 * Phase 5.5 Admin Details & Temporary Status Management Page (`/super-admin/admins/:adminId`).
 * Displays fictional Admin profile summary, read-only District + Scheme assignment scope,
 * and confirmed Active/Inactive in-memory status toggling without deletion or permission changes.
 */
export function SuperAdminAdminDetailsPage({
  admins = [],
}: SuperAdminAdminDetailsPageProps) {
  const { adminId } = useParams<{ adminId: string }>();
  const { language } = useLanguage();
  const copy = SUPER_ADMIN_COPY[language];
  const { statusOverrides, setAdminDemoStatus } = useSuperAdminDemoStore();
  const [liveAdminState, setLiveAdminState] = useState<{
    id: string;
    admin: DemoAdminDirectoryRecord | null;
  } | null>(null);
  const [liveSchemes, setLiveSchemes] = useState<readonly ApprovedAssignableScheme[]>([
    {
      schemeId: 'SBY-FREE-5L',
      labelEn: '5 lakh free insurance plan for 2 years',
      labelHi: '5 लाख मुफ्त बीमा योजना (2 वर्ष के लिए)',
      source: 'owner_approved_registry',
      isDemoRecord: true,
    },
  ]);

  useEffect(() => {
    let active = true;
    superAdminApi
      .getSchemes()
      .then((res) => {
        if (active && res.success && res.data && Array.isArray(res.data.items)) {
          const mapped: ApprovedAssignableScheme[] = res.data.items.map((item) => ({
            schemeId: item.schemeId,
            labelEn: item.schemeName,
            labelHi: item.schemeName,
            source: 'owner_approved_registry',
            isDemoRecord: true,
          }));
          setLiveSchemes((prev) => {
            const merged = [...prev];
            for (const item of mapped) {
              if (!merged.some((existing) => existing.schemeId === item.schemeId)) {
                merged.push(item);
              }
            }
            return merged;
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!adminId) return;
    let active = true;
    superAdminApi
      .getAdminById(adminId)
      .then((res) => {
        if (!active) return;
        if (res && res.data) {
          const item = res.data;
          setLiveAdminState({
            id: adminId,
            admin: {
              id: item._id || item.adminCode || 'ADM-01',
              adminCode: item.adminCode || 'ADM-01',
              displayName: item.displayName || 'Administrator',
              email: item.email || `${item.adminCode}@swasthbharatyojna.com`,
              contactNumber: '+91 90000 00000',
              status: item.status === 'active' ? 'active' : 'inactive',
              createdAt: item.createdAt || new Date().toISOString(),
              assignedState: 'Delhi',
              assignedDistrict:
                (Array.isArray(item.assignedDistricts)
                  ? item.assignedDistricts[0]
                  : typeof item.assignedDistricts === 'string'
                    ? item.assignedDistricts.split(' ')[0]
                    : null) || 'Central Delhi',
              assignedSchemeIds: Array.isArray(item.assignedSchemes)
                ? item.assignedSchemes
                : typeof item.assignedSchemes === 'string' && item.assignedSchemes
                  ? item.assignedSchemes.split(' ')
                  : [],
              assignedSchemeLabels: {},
              isDemoRecord: true as const,
            },
          });
        } else {
          setLiveAdminState({ id: adminId, admin: null });
        }
      })
      .catch(() => {
        if (active) {
          setLiveAdminState({ id: adminId, admin: null });
        }
      });
    return () => {
      active = false;
    };
  }, [adminId]);

  const isAdminLoading = Boolean(adminId && liveAdminState?.id !== adminId);
  const liveAdmin =
    liveAdminState && liveAdminState.id === adminId ? liveAdminState.admin : null;

  const effectiveAdmins = useMemo(() => {
    if (liveAdmin) {
      return [liveAdmin, ...admins.filter((a) => a.id !== liveAdmin.id && a.adminCode !== liveAdmin.adminCode)];
    }
    return admins;
  }, [liveAdmin, admins]);

  const resolved = useMemo(
    () => resolveAdminById(effectiveAdmins, statusOverrides, adminId),
    [effectiveAdmins, statusOverrides, adminId],
  );

  useDocumentTitle(
    resolved.found
      ? `${resolved.admin.adminCode} — ${copy.detailPageTitle}`
      : copy.detailNotFoundTitle,
  );

  const [pendingNextStatus, setPendingNextStatus] = useState<DemoAdminAccountStatus | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!resolved.found && isAdminLoading) {
    return (
      <div className="space-y-6">
        <LoadingState
          title={language === 'hi' ? 'एडमिन विवरण लोड हो रहा है...' : 'Loading administrator details...'}
        />
      </div>
    );
  }

  if (!resolved.found) {
    return (
      <div className="space-y-6">
        <div>
          <Link
            to="/super-admin/admins"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.detailBackToList}</span>
          </Link>
        </div>

        <h1 className="sr-only">{copy.detailNotFoundTitle}</h1>

        <EmptyState
          title={copy.detailNotFoundTitle}
          description={copy.detailNotFoundDescription}
          action={
            <Link
              to="/super-admin/admins"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-ink-inverse hover:bg-brand-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{copy.detailBackToList}</span>
            </Link>
          }
        />
      </div>
    );
  }

  const { admin } = resolved;
  const nextToggleStatus: DemoAdminAccountStatus =
    admin.status === 'active' ? 'inactive' : 'active';

  function handleConfirmStatusChange(): void {
    if (!pendingNextStatus) {
      return;
    }
    setAdminDemoStatus(admin.id, pendingNextStatus);
    setFeedback(
      copy.statusUpdatedFeedback(admin.displayName, copy.statusLabels[pendingNextStatus]),
    );
    setPendingNextStatus(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/super-admin/admins"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-brand-700 hover:text-brand-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.detailBackToList}</span>
        </Link>
      </div>

      <Section
        eyebrow={copy.detailEyebrow}
        title={admin.displayName}
        headingLevel="h1"
        description={admin.adminCode}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={admin.status === 'active' ? 'success' : 'neutral'} size="md" dot>
            {copy.statusLabels[admin.status]}
          </Badge>
        </div>
      </Section>

      {/* Profile Summary */}
      <Section
        title={copy.detailProfileHeading}
        description={copy.detailProfileDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.adminCode}</dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-ink-primary">
              {admin.adminCode}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.displayName}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-primary">{admin.displayName}</dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.email}</dt>
            <dd className="mt-1 font-mono text-xs text-ink-primary break-all">{admin.email}</dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.contact}</dt>
            <dd className="mt-1 text-sm text-ink-secondary">
              {admin.contactNumber ?? copy.unavailableValue}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.createdAt}</dt>
            <dd className="mt-1 text-sm text-ink-primary">
              {formatDateTime(admin.createdAt, language)}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.lastActivityAt}</dt>
            <dd className="mt-1 text-sm text-ink-secondary">
              {admin.lastActivityAt
                ? formatDateTime(admin.lastActivityAt, language)
                : copy.unavailableValue}
            </dd>
          </div>
        </dl>
      </Section>

      {/* Phase 5.6 District & Scheme Assignment Management */}
      <AdminAssignmentManager
        adminId={admin.id}
        admins={effectiveAdmins}
        availableSchemes={liveSchemes}
        showOverviewLink
      />

      {/* Temporary Active/Inactive Demo Status Management */}
      <Section
        title={copy.detailStatusMgmtHeading}
        description={copy.detailStatusMgmtDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-strong border-l-4 border-l-brand-700 bg-surface-subtle p-4">
            <div>
              <p className="text-xs font-medium text-ink-muted">{copy.fields.status}</p>
              <div className="mt-1.5">
                <Badge variant={admin.status === 'active' ? 'success' : 'neutral'} size="md" dot>
                  {copy.statusLabels[admin.status]}
                </Badge>
              </div>
            </div>

            <Button
              type="button"
              variant={nextToggleStatus === 'active' ? 'primary' : 'outline'}
              onClick={() => {
                setFeedback(null);
                setPendingNextStatus(nextToggleStatus);
              }}
              leftIcon={
                nextToggleStatus === 'active' ? (
                  <UserCheck className="h-4 w-4" />
                ) : (
                  <UserMinus className="h-4 w-4" />
                )
              }
            >
              {nextToggleStatus === 'active'
                ? copy.activateAdminButton
                : copy.deactivateAdminButton}
            </Button>
          </div>

          {feedback && <Alert variant="success">{feedback}</Alert>}
        </div>
      </Section>

      <Modal
        isOpen={Boolean(pendingNextStatus)}
        onClose={() => setPendingNextStatus(null)}
        title={copy.statusModalTitle}
        description={
          pendingNextStatus
            ? copy.statusModalBody(admin.displayName, copy.statusLabels[pendingNextStatus])
            : undefined
        }
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingNextStatus(null)}>
              {copy.statusModalCancel}
            </Button>
            <Button variant="primary" onClick={handleConfirmStatusChange}>
              {copy.statusModalConfirm}
            </Button>
          </>
        }
      >
        <p className="text-xs text-ink-muted">{copy.detailStatusInMemoryNote}</p>
      </Modal>
    </div>
  );
}
