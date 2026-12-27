import { useEffect, useState } from 'react';
import { RotateCcw, Save, ShieldCheck, X } from 'lucide-react';
import { Alert, Badge, Button, Input, Section } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { superAdminApi, type SuperAdminProfile } from '@/services/api';
import { formatIstDateTime } from '@/utils';
import { ChangePasswordSection } from '@/features/admin/components/ChangePasswordSection';
import { useSuperAdminDemoStore } from '../context/superAdminDemoStoreContext';
import { SUPER_ADMIN_GOVERNANCE_COPY } from '../data/superAdminGovernanceCopy';
import type { SafeProfileValidationError } from '../data/superAdminGovernanceModel';
import { DEFAULT_DEMO_SUPER_ADMIN_PROFILE } from '../data/superAdminGovernanceUtils';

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
 * Phase 5.7 Super Admin Profile Page (`/super-admin/profile`).
 * Displays read-only fictional governance identity and allows safe in-memory display edits.
 */
export function SuperAdminProfilePage() {
  const { language } = useLanguage();
  const copy = SUPER_ADMIN_GOVERNANCE_COPY[language].profile;
  const { superAdminProfile, updateSuperAdminProfile, resetSuperAdminProfile } =
    useSuperAdminDemoStore();

  useDocumentTitle(copy.pageTitle);

  const [liveProfile, setLiveProfile] = useState<SuperAdminProfile | null>(null);

  useEffect(() => {
    let active = true;
    superAdminApi
      .getProfile()
      .then((res) => {
        if (active && res.success && res.data) {
          setLiveProfile(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const effectiveDisplayName = liveProfile?.displayName || superAdminProfile.displayName;
  const effectiveCode = liveProfile?.superAdminCode || superAdminProfile.superAdminCode;
  const effectiveEmail = liveProfile?.email || superAdminProfile.email;
  const effectiveContactDisplay =
    liveProfile?.contactDisplay || liveProfile?.email || superAdminProfile.contactDisplay;
  const effectiveLastLogin =
    formatIstDateTime(liveProfile?.lastLoginAt, language) ??
    formatDateTime(superAdminProfile.lastDemoLoginAt, language);

  const [draftDisplayName, setDraftDisplayName] = useState<string | null>(null);
  const [draftContactDisplay, setDraftContactDisplay] = useState<string | null>(null);
  const displayName = draftDisplayName ?? effectiveDisplayName;
  const contactDisplay = draftContactDisplay ?? effectiveContactDisplay;
  const setDisplayName = setDraftDisplayName;
  const setContactDisplay = setDraftContactDisplay;
  const [errors, setErrors] = useState<readonly SafeProfileValidationError[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSave(): Promise<void> {
    setFeedback(null);
    const res = updateSuperAdminProfile({ displayName, contactDisplay });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors([]);
    setDisplayName(res.sanitized.displayName);
    setContactDisplay(res.sanitized.contactDisplay);
    try {
      const apiRes = await superAdminApi.updateProfile({
        displayName: res.sanitized.displayName,
        contactDisplay: res.sanitized.contactDisplay,
      });
      if (apiRes.success && apiRes.data) {
        setLiveProfile(apiRes.data);
      }
    } catch {
      // Keep local sanitized state if API fails
    }
    setFeedback(copy.savedFeedback);
  }

  function handleCancel(): void {
    setErrors([]);
    setFeedback(null);
    setDraftDisplayName(null);
    setDraftContactDisplay(null);
  }

  function handleReset(): void {
    resetSuperAdminProfile();
    setErrors([]);
    setDisplayName(DEFAULT_DEMO_SUPER_ADMIN_PROFILE.displayName);
    setContactDisplay(DEFAULT_DEMO_SUPER_ADMIN_PROFILE.contactDisplay);
    setFeedback(copy.resetFeedback);
  }

  return (
    <div className="space-y-6">
      <Section
        eyebrow={copy.eyebrow}
        title={effectiveDisplayName}
        headingLevel="h1"
        description={copy.subtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success" size="md" dot>
            {copy.activeStatusBadge}
          </Badge>
          <Badge variant="brand" size="sm" icon={<ShieldCheck className="h-3 w-3" />}>
            {effectiveCode}
          </Badge>
        </div>
      </Section>

      {/* Read-Only Governance Account Summary */}
      <Section
        title={copy.identityHeading}
        description={copy.identityDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.superAdminCode}</dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-ink-primary">
              {effectiveCode}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.role}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-primary">{copy.roleValue}</dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.governanceScope}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-primary">
              {language === 'hi'
                ? superAdminProfile.governanceScopeHi
                : superAdminProfile.governanceScopeEn}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.email}</dt>
            <dd className="mt-1 font-mono text-xs text-ink-primary break-all">
              {effectiveEmail}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.status}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-primary">
              {copy.activeStatusBadge}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.lastLogin}</dt>
            <dd className="mt-1 text-sm text-ink-secondary">{effectiveLastLogin}</dd>
          </div>
        </dl>
      </Section>

      {/* Safe Display Fields Edit Form */}
      <Section
        title={copy.editHeading}
        description={copy.editDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <div className="space-y-4">
          {errors.length > 0 && (
            <Alert variant="danger">
              <ul className="list-disc space-y-1 pl-4 text-sm">
                {errors.map((err) => (
                  <li key={err}>{copy.validationErrors[err]}</li>
                ))}
              </ul>
            </Alert>
          )}

          {feedback && (
            <div role="status" aria-live="polite">
              <Alert variant="success">{feedback}</Alert>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              id="super-admin-profile-name"
              label={copy.fields.displayName}
              value={displayName}
              onChange={(event) => {
                setDisplayName(event.target.value);
                setFeedback(null);
              }}
            />
            <Input
              id="super-admin-profile-contact"
              label={copy.fields.contactDisplay}
              value={contactDisplay}
              onChange={(event) => {
                setContactDisplay(event.target.value);
                setFeedback(null);
              }}
            />
          </div>

          <p className="text-xs text-ink-muted">{copy.noSecurityChangesNote}</p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="primary"
              onClick={handleSave}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {copy.saveButton}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              leftIcon={<X className="h-4 w-4" />}
            >
              {copy.cancelButton}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleReset}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              {copy.resetButton}
            </Button>
          </div>
        </div>
      </Section>

      <ChangePasswordSection minLength={10} />
    </div>
  );
}
