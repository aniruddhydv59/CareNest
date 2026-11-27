import { Link, useLocation } from 'react-router';
import { ArrowRight, Edit3, Plus, ShieldAlert, User, Users } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Card,
  CardFooter,
  EmptyState,
  Grid,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { maskIndianMobile } from '@/features/authentication';
import { useDocumentTitle } from '@/hooks';
import { useCitizenDemoStore } from '../data/citizenDemoState';
import { PROFILE_FAMILY_COPY } from '../data/citizenProfileFamilyCopy';

/**
 * Module C4 — Family Members Overview ("/dashboard/family").
 * Displays Self summary (non-duplicable), additional Spouse/Child/Parent cards, or EmptyState.
 */
export function FamilyMembersPage() {
  const { language } = useLanguage();
  const copy = PROFILE_FAMILY_COPY[language];
  const famCopy = copy.family;
  const { profile, familyMembers } = useCitizenDemoStore();
  const location = useLocation();

  useDocumentTitle(famCopy.pageTitle);

  const navState =
    location.state && typeof location.state === 'object'
      ? (location.state as Record<string, unknown>)
      : {};
  const wasRemoved = navState.memberRemoved === true;
  const wasSaved = navState.memberSaved === true;

  const selfDisplayName = profile.isFallbackSession
    ? language === 'hi'
      ? 'डेमो नागरिक'
      : 'Demo Citizen'
    : profile.fullName;

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: famCopy.heading },
        ]}
      />

      <Section
        eyebrow={famCopy.eyebrow}
        title={famCopy.heading}
        headingLevel="h1"
        description={famCopy.subtitle}
        actions={
          <Link
            to="/dashboard/family/add"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{famCopy.addButton}</span>
          </Link>
        }
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info">{copy.common.demoBadge}</Badge>
          <Badge variant="neutral">{famCopy.memberCountLabel(familyMembers.length)}</Badge>
        </div>
      </Section>

      {wasSaved && (
        <Alert variant="success" role="status" title={famCopy.savedBannerTitle}>
          {famCopy.savedBannerBody}
        </Alert>
      )}

      {wasRemoved && (
        <Alert variant="info" role="status" title={famCopy.removedBannerTitle}>
          {famCopy.removedBannerBody}
        </Alert>
      )}

      <Alert variant="info" title={famCopy.demoNoticeTitle}>
        {famCopy.demoNoticeBody}
      </Alert>

      {/* Primary Citizen (Self) card — prevents duplicate Self additions */}
      <Card variant="subtle" padding="md" className="border-border-strong border-t-4 border-t-brand-700">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Avatar name={selfDisplayName} size="md" />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-ink-primary sm:text-base">
                  {selfDisplayName}
                </h2>
                <Badge variant="brand" size="sm" icon={<User className="h-3 w-3" />}>
                  {copy.common.relationshipLabels.self}
                </Badge>
              </div>
              <p className="font-mono text-xs text-ink-muted tabular-nums">
                {profile.maskedMobile}
              </p>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {famCopy.primarySelfNote}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/profile"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
          >
            <span>{famCopy.manageSelfLink}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Card>

      {/* Additional Family Members */}
      <Section title={famCopy.listHeading} spacing="none">
        {familyMembers.length === 0 ? (
          <EmptyState
            title={famCopy.emptyTitle}
            description={famCopy.emptyDescription}
            icon={<Users className="h-5 w-5" />}
            action={
              <Link
                to="/dashboard/family/add"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{famCopy.emptyAction}</span>
              </Link>
            }
          />
        ) : (
          <Grid cols={1} mdCols={2} lgCols={3} gap="md">
            {familyMembers.map((member) => (
              <Card
                key={member.id}
                as="article"
                padding="md"
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar name={member.fullName} size="sm" />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-ink-primary sm:text-base">
                          {member.fullName}
                        </h3>
                        <p className="text-xs text-ink-muted">
                          {copy.common.genderLabels[member.gender]}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary" size="sm">
                      {copy.common.relationshipLabels[member.relationship]}
                    </Badge>
                  </div>

                  <dl className="grid grid-cols-1 gap-2 rounded-lg border border-border-subtle bg-surface-subtle p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-ink-muted">{copy.familyDetails.dobLabel}</dt>
                      <dd className="font-mono font-medium text-ink-primary tabular-nums">
                        {member.dateOfBirth}
                      </dd>
                    </div>
                    {member.mobileNumber && (
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-ink-muted">{copy.familyDetails.mobileLabel}</dt>
                        <dd className="font-mono font-medium text-ink-primary tabular-nums">
                          {maskIndianMobile(member.mobileNumber)}
                        </dd>
                      </div>
                    )}
                    {member.email && (
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-ink-muted">{copy.familyDetails.emailLabel}</dt>
                        <dd className="truncate font-medium text-ink-primary">{member.email}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                <CardFooter className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
                  <Link
                    to={`/dashboard/family/${member.id}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
                  >
                    <span>{famCopy.viewDetailsButton}</span>
                  </Link>
                  <Link
                    to={`/dashboard/family/${member.id}/edit`}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-3 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{famCopy.editButton}</span>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </Grid>
        )}
      </Section>

      <Alert variant="warning" title={famCopy.coverageNoticeTitle}>
        <span className="inline-flex items-start gap-1.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{famCopy.coverageNoticeBody}</span>
        </span>
      </Alert>
    </div>
  );
}
