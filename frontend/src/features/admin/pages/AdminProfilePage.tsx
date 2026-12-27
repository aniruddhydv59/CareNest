import { useEffect, useState } from 'react';
import { MapPin, RotateCcw, Save, UserCheck, X } from 'lucide-react';
import { Alert, Badge, Button, Input, Section } from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { adminApi } from '@/services/api';
import { formatIstDateTime } from '@/utils';
import { ChangePasswordSection } from '../components/ChangePasswordSection';
import { useAdminDemoProfile } from '../context/adminDemoProfileContext';
import { ADMIN_PROFILE_COPY } from '../data/adminProfileCopy';
import {
  DEFAULT_DEMO_ADMIN_PROFILE,
  type AdminProfileValidationError,
} from '../data/adminProfileUtils';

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
 * Phase 5.7 Scoped Admin Profile Page (`/admin/profile`).
 * Displays only the authenticated Admin's own identity & read-only District + Scheme scope.
 * Never imports or exposes other Admins' records.
 */
export function AdminProfilePage() {
  const { language } = useLanguage();
  const copy = ADMIN_PROFILE_COPY[language];
  const { profile, updateProfile, resetProfile } = useAdminDemoProfile();

  useDocumentTitle(copy.pageTitle);

  const [liveProfile, setLiveProfile] = useState<{
    displayName: string;
    adminCode: string;
    email: string;
    contactDisplay: string;
    status: string;
    lastLoginAt?: string | null;
    assignedDistricts: string[];
    assignedSchemes: string[];
  } | null>(null);

  useEffect(() => {
    let active = true;
    adminApi
      .getProfile()
      .then((res) => {
        if (active && res.success && res.data) {
          const d = res.data;
          setLiveProfile({
            displayName: d.displayName || profile.displayName,
            adminCode: d.adminCode || profile.adminCode,
            email: d.email || profile.email,
            contactDisplay: d.contactDisplay || d.email || profile.contactDisplay,
            status: d.status || 'active',
            lastLoginAt: d.lastLoginAt ?? null,
            assignedDistricts: d.assignedDistricts ?? [],
            assignedSchemes: d.assignedSchemes ?? [],
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [profile.adminCode, profile.contactDisplay, profile.displayName, profile.email]);

  const effectiveDisplayName = liveProfile?.displayName ?? profile.displayName;
  const effectiveAdminCode = liveProfile?.adminCode ?? profile.adminCode;
  const effectiveEmail = liveProfile?.email ?? profile.email;
  const effectiveDistrictLabel =
    liveProfile && liveProfile.assignedDistricts.length > 0
      ? liveProfile.assignedDistricts.join(', ')
      : `${profile.assignedDistrict}, ${profile.assignedState}`;
  const effectiveLastLogin = liveProfile
    ? (formatIstDateTime(liveProfile.lastLoginAt, language) ??
      (language === 'hi' ? 'सक्रिय सत्र' : 'Active session'))
    : formatDateTime(profile.lastDemoLoginAt, language);

  const [draftDisplayName, setDraftDisplayName] = useState<string | null>(null);
  const [draftContactDisplay, setDraftContactDisplay] = useState<string | null>(null);
  const displayName = draftDisplayName ?? effectiveDisplayName;
  const contactDisplay =
    draftContactDisplay ??
    (liveProfile
      ? liveProfile.contactDisplay || liveProfile.email || profile.contactDisplay
      : profile.contactDisplay);
  const setDisplayName = setDraftDisplayName;
  const setContactDisplay = setDraftContactDisplay;
  const [errors, setErrors] = useState<readonly AdminProfileValidationError[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  function handleSave(): void {
    setFeedback(null);
    const res = updateProfile({ displayName, contactDisplay });
    if (!res.ok) {
      setErrors(res.errors);
      return;
    }
    setErrors([]);
    setDisplayName(res.updatedProfile.displayName);
    setContactDisplay(res.updatedProfile.contactDisplay);
    setFeedback(copy.savedFeedback);
  }

  function handleCancel(): void {
    setErrors([]);
    setFeedback(null);
    setDraftDisplayName(null);
    setDraftContactDisplay(null);
  }

  function handleReset(): void {
    resetProfile();
    setErrors([]);
    setDisplayName(DEFAULT_DEMO_ADMIN_PROFILE.displayName);
    setContactDisplay(DEFAULT_DEMO_ADMIN_PROFILE.contactDisplay);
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
          <Badge variant="brand" size="sm" icon={<UserCheck className="h-3 w-3" />}>
            {effectiveAdminCode}
          </Badge>
        </div>
      </Section>

      {/* Read-Only Account Identity */}
      <Section
        title={copy.identityHeading}
        description={copy.identityDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.adminCode}</dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-ink-primary">
              {effectiveAdminCode}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.role}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-primary">{copy.roleValue}</dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.status}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-primary">
              {copy.activeStatusBadge}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.email}</dt>
            <dd className="mt-1 font-mono text-xs text-ink-primary break-all">
              {effectiveEmail}
            </dd>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface-subtle p-3.5">
            <dt className="text-xs font-medium text-ink-muted">{copy.fields.lastLogin}</dt>
            <dd className="mt-1 text-sm text-ink-secondary">{effectiveLastLogin}</dd>
          </div>
        </dl>
      </Section>

      {/* Read-Only Scoped District + Scheme Assignment */}
      <Section
        title={copy.scopeHeading}
        description={copy.scopeDescription}
        headingLevel="h2"
        surface="card"
        spacing="md"
      >
        <p className="mb-4 text-xs text-ink-muted">{copy.scopeReadOnlyNote}</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border-strong border-l-4 border-l-brand-700 bg-surface-subtle p-3.5">
            <p className="text-xs font-medium text-ink-muted">{copy.fields.assignedLocation}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
              <MapPin className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
              <span>{effectiveDistrictLabel}</span>
            </p>
          </div>
          <div className="rounded-lg border border-border-strong border-l-4 border-l-brand-700 bg-surface-subtle p-3.5">
            <p className="text-xs font-medium text-ink-muted">{copy.fields.assignedSchemes}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {profile.assignedSchemeIds.map((schemeId) => {
                const label = profile.assignedSchemeLabels[schemeId];
                const text = label ? (language === 'hi' ? label.hi : label.en) : schemeId;
                return (
                  <Badge key={schemeId} variant="brand" size="sm">
                    {schemeId} · {text}
                  </Badge>
                );
              })}
            </div>
          </div>
        </div>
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
              id="admin-profile-name"
              label={copy.fields.displayName}
              value={displayName}
              onChange={(event) => {
                setDisplayName(event.target.value);
                setFeedback(null);
              }}
            />
            <Input
              id="admin-profile-contact"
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

      <ChangePasswordSection minLength={8} />
    </div>
  );
}
