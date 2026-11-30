import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { ArrowLeft, Globe, Heart, Search } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Container,
  EmptyState,
  Grid,
  Section,
} from '@/components';
import { useCitizenSession, useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { cn } from '@/utils';
import { catalogApi } from '@/services/api';
import { HospitalCard } from '../components/HospitalCard';
import { HOSPITAL_COPY } from '../data/hospitalCopy';
import { PUBLIC_VERIFIED_HOSPITALS_SOURCE } from '../data/mockHospitals';
import { usePreferredHospitals } from '../data/usePreferredHospitals';

export interface PreferredHospitalsPageProps {
  readonly recordsSource?: readonly unknown[];
  readonly searchRoutePath?: string;
  readonly detailsPathPrefix?: string;
}

/**
 * Module E4 — My Preferred Hospitals Page ("/hospitals/preferred").
 * Protected by the existing CitizenSessionContext guard. Displays only genuinely verified
 * public hospitals revalidated against `recordsSource` via Phase 4.1 safeguards.
 */
export function PreferredHospitalsPage({
  recordsSource = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  searchRoutePath = ROUTES.public.hospitalFinder,
  detailsPathPrefix = '/hospitals',
}: PreferredHospitalsPageProps) {
  const { sessionStatus } = useCitizenSession();
  const { language, setLanguage } = useLanguage();
  const copy = HOSPITAL_COPY[language];
  const pref = copy.preferred;

  useDocumentTitle(pref.pageTitle);

  const [liveHospitals, setLiveHospitals] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;
    catalogApi.getHospitals({ limit: 100 }).then((res) => {
      const rawRecords = Array.isArray(res.data)
        ? res.data
        : (res.data as any)?.records ?? [];
      if (!cancelled && res.success && rawRecords.length) {
        const formatted = rawRecords.map((item: any) => ({
          ...item,
          latitude: item.latitude ?? item.coordinates?.latitude,
          longitude: item.longitude ?? item.coordinates?.longitude,
          lastVerifiedAt:
            typeof item.lastVerifiedAt === 'string'
              ? item.lastVerifiedAt
              : item.verifiedDetails?.lastVerifiedAt
                ? new Date(item.verifiedDetails.lastVerifiedAt).toISOString()
                : undefined,
        }));
        setLiveHospitals(formatted);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const effectiveSource = liveHospitals.length > 0 ? liveHospitals : recordsSource;

  const {
    hospitals,
    storageError,
    feedback,
    removeHospital,
  } = usePreferredHospitals(effectiveSource);

  // Reuse existing CitizenSessionContext protected-route guards.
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

  return (
    <Container className="py-8 sm:py-10">
      <div className="space-y-6 sm:space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb
            items={[
              { label: copy.details.breadcrumbSearch, to: searchRoutePath },
              { label: pref.breadcrumbPreferred },
            ]}
          />
          <div
            role="group"
            aria-label={copy.search.languageGroupLabel}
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
                'inline-flex min-h-11 items-center rounded-md px-2.5 text-xs font-semibold transition-colors duration-150',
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
                'inline-flex min-h-11 items-center rounded-md px-2.5 text-xs font-semibold transition-colors duration-150',
                language === 'hi'
                  ? 'bg-brand-700 text-ink-inverse'
                  : 'text-ink-secondary hover:text-ink-primary',
              )}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <div>
          <Link
            to={searchRoutePath}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand-700 underline-offset-4 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.details.backToSearchButton}</span>
          </Link>
        </div>

        <Section
          eyebrow={pref.eyebrow}
          title={pref.heading}
          headingLevel="h1"
          description={pref.subtitle}
          surface="card"
          spacing="lg"
          className="border-t-4 border-t-brand-700 border-border-strong"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand" icon={<Heart className="h-3.5 w-3.5" />}>
              {pref.savedCountLabel(hospitals.length)}
            </Badge>
            <Badge variant="info">{copy.badge}</Badge>
          </div>
        </Section>

        <Alert variant="warning" title={pref.disclosureTitle}>
          {pref.disclosureBody}
        </Alert>

        {storageError === 'storage_unavailable' && (
          <Alert variant="danger" role="alert">
            {pref.storageUnavailableError}
          </Alert>
        )}

        {storageError === 'storage_corrupted' && (
          <Alert variant="warning" role="status">
            {pref.storageCorruptedNotice}
          </Alert>
        )}

        {feedback?.kind === 'removed' && (
          <Alert variant="info" role="status">
            {pref.feedbackRemoved}
          </Alert>
        )}

        {feedback?.kind === 'storage_error' && (
          <Alert variant="danger" role="alert">
            {pref.storageUnavailableError}
          </Alert>
        )}

        <p role="status" aria-live="polite" className="text-sm font-medium text-ink-secondary">
          {pref.savedCountLabel(hospitals.length)}
        </p>

        {hospitals.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title={pref.emptyTitle}
            description={pref.emptyDescription}
            action={
              <Link
                to={searchRoutePath}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{pref.browseHospitalsButton}</span>
              </Link>
            }
          />
        ) : (
          <Grid cols={1} mdCols={2} lgCols={3} gap="md">
            {hospitals.map((hospital) => (
              <HospitalCard
                key={hospital.id}
                hospital={hospital}
                isSaved
                preferredActionMode="remove"
                onTogglePreferred={removeHospital}
                detailsPathPrefix={detailsPathPrefix}
              />
            ))}
          </Grid>
        )}
      </div>
    </Container>
  );
}
