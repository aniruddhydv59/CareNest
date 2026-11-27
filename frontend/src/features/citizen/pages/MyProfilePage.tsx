import { Link, useLocation } from 'react-router';
import { ArrowRight, Edit3, ShieldCheck, Users } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Card,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import {
  calculateProfileCompletion,
  useCitizenDemoProfile,
} from '../data/citizenDemoState';
import { PROFILE_FAMILY_COPY } from '../data/citizenProfileFamilyCopy';

/**
 * Module C2 — My Profile Overview ("/dashboard/profile").
 * Displays in-memory citizen profile fields, honest dynamic completion, and Edit Profile link.
 */
export function MyProfilePage() {
  const { language } = useLanguage();
  const copy = PROFILE_FAMILY_COPY[language];
  const profileCopy = copy.profile;
  const profile = useCitizenDemoProfile();
  const location = useLocation();

  useDocumentTitle(profileCopy.pageTitle);

  const wasUpdated =
    Boolean(location.state) &&
    typeof location.state === 'object' &&
    (location.state as Record<string, unknown>).profileUpdated === true;

  const completion = calculateProfileCompletion(profile);
  const genderDisplay = profile.gender
    ? copy.common.genderLabels[profile.gender]
    : copy.common.notProvided;

  const profileRows = [
    {
      label: profileCopy.fields.fullName,
      value: profile.isFallbackSession ? copy.common.notProvided : profile.fullName,
    },
    {
      label: profileCopy.fields.mobile,
      value: profile.maskedMobile,
      isMono: true,
    },
    {
      label: profileCopy.fields.email,
      value: profile.email || copy.common.notProvided,
    },
    {
      label: profileCopy.fields.dob,
      value: profile.dateOfBirth || copy.common.notProvided,
      isMono: Boolean(profile.dateOfBirth),
    },
    {
      label: profileCopy.fields.gender,
      value: genderDisplay,
    },
    {
      label: profileCopy.fields.state,
      value: profile.stateLabel || copy.common.notProvided,
    },
    {
      label: profileCopy.fields.district,
      value: profile.districtLabel || copy.common.notProvided,
    },
    {
      label: profileCopy.fields.fullAddress,
      value: profile.fullAddress || copy.common.notProvided,
      fullSpan: true,
    },
  ] as const;

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: profileCopy.heading },
        ]}
      />

      <Section
        eyebrow={profileCopy.eyebrow}
        title={profileCopy.heading}
        headingLevel="h1"
        description={profileCopy.subtitle}
        actions={
          <Link
            to="/dashboard/profile/edit"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            <span>{profileCopy.editButton}</span>
          </Link>
        }
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info">{copy.common.demoBadge}</Badge>
          <Badge variant="neutral">{copy.common.unverifiedBadge}</Badge>
        </div>
      </Section>

      {wasUpdated && (
        <Alert variant="success" role="status" title={profileCopy.updatedBannerTitle}>
          {profileCopy.updatedBannerBody}
        </Alert>
      )}

      <Alert variant="info" title={profileCopy.demoNoticeTitle}>
        {profileCopy.demoNoticeBody}
      </Alert>

      {/* Honest dynamic profile completion calculated from actual populated fields */}
      <Card padding="md" className="space-y-3 border-border-strong border-t-4 border-t-brand-700">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink-primary">
            {profileCopy.completionHeading}
          </h2>
          <span className="font-mono text-xs font-semibold text-brand-800 tabular-nums">
            {profileCopy.completionSummary(
              completion.filledCount,
              completion.totalCount,
              completion.percentage,
            )}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={profileCopy.completionHeading}
          aria-valuenow={completion.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle"
        >
          <div
            className="h-full rounded-full bg-brand-700 transition-all duration-200"
            style={{ width: `${completion.percentage}%` }}
          />
        </div>
        <p className="text-xs text-ink-muted">{profileCopy.completionNote}</p>
      </Card>

      {/* Citizen Profile Details */}
      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
          <ShieldCheck className="h-5 w-5 text-brand-700" aria-hidden="true" />
          <h2 className="text-base font-semibold text-ink-primary">
            {profileCopy.detailsHeading}
          </h2>
        </div>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {profileRows.map((row) => (
            <div
              key={row.label}
              className={
                'fullSpan' in row && row.fullSpan
                  ? 'rounded-lg border border-border-subtle bg-surface-subtle p-3.5 sm:col-span-2'
                  : 'rounded-lg border border-border-subtle bg-surface-subtle p-3.5'
              }
            >
              <dt className="text-xs font-medium text-ink-muted">{row.label}</dt>
              <dd
                className={
                  'isMono' in row && row.isMono
                    ? 'mt-1 font-mono text-sm font-medium text-ink-primary tabular-nums'
                    : 'mt-1 text-sm font-medium text-ink-primary break-words'
                }
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card variant="subtle" padding="md">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-ink-primary">
                {profileCopy.familyCtaHeading}
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {profileCopy.familyCtaBody}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/family"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
          >
            <span>{profileCopy.familyCtaLink}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
