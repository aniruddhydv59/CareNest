import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  Globe,
  Heart,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Container,
  EmptyState,
  Grid,
  LoadingState,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { cn } from '@/utils';
import { catalogApi } from '@/services/api';
import { normalizeHospitalApiRecord } from '../data/hospitalApiAdapter';
import type { Hospital } from '../data/hospitalModel';
import { HOSPITAL_COPY } from '../data/hospitalCopy';
import { resolvePublicHospitalDetails } from '../data/hospitalDetails';
import { PUBLIC_VERIFIED_HOSPITALS_SOURCE } from '../data/mockHospitals';
import { usePreferredHospitals } from '../data/usePreferredHospitals';

export interface HospitalDetailsPageProps {
  /**
   * Defaults to `PUBLIC_VERIFIED_HOSPITALS_SOURCE` (empty in frontend-only mode).
   * Strictly gated through Phase 4.1 `getPublicHospitalById()` regardless of source.
   */
  readonly recordsSource?: readonly unknown[];
  readonly searchRoutePath?: string;
  readonly preferredRoutePath?: string;
}

function formatVerifiedDate(iso: string | undefined, language: 'en' | 'hi'): string | null {
  if (!iso) {
    return null;
  }
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

/**
 * Module E3 — Public Hospital Details Page ("/hospitals/:hospitalId").
 * Displays details ONLY for eligible genuine verified hospital records resolved through
 * Phase 4.1 public verification safeguards. Does not include Preferred Hospitals UI (Phase 4.4).
 */
export function HospitalDetailsPage({
  recordsSource = PUBLIC_VERIFIED_HOSPITALS_SOURCE,
  searchRoutePath = ROUTES.public.hospitalFinder,
  preferredRoutePath = ROUTES.public.preferredHospitals,
}: HospitalDetailsPageProps) {
  const { hospitalId = '' } = useParams();
  const { language, setLanguage } = useLanguage();
  const copy = HOSPITAL_COPY[language];
  const det = copy.details;
  const pref = copy.preferred;

  const [liveHospitalState, setLiveHospitalState] = useState<{
    id: string;
    hospital: Hospital | null;
  } | null>(null);

  useEffect(() => {
    if (!hospitalId) return;
    let cancelled = false;
    catalogApi
      .getHospitalById(hospitalId)
      .then((res) => {
        if (!cancelled) {
          setLiveHospitalState({
            id: hospitalId,
            hospital: res.success && res.data ? normalizeHospitalApiRecord(res.data) : null,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLiveHospitalState({ id: hospitalId, hospital: null });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [hospitalId]);

  const isHospitalLoading = Boolean(
    hospitalId && recordsSource.length === 0 && liveHospitalState?.id !== hospitalId,
  );
  const liveHospital =
    liveHospitalState?.id === hospitalId ? liveHospitalState.hospital : null;

  const effectiveRecords = useMemo(() => {
    if (liveHospital) {
      return [liveHospital, ...recordsSource];
    }
    return recordsSource;
  }, [liveHospital, recordsSource]);

  const resolution = useMemo(
    () => resolvePublicHospitalDetails(hospitalId, effectiveRecords),
    [hospitalId, effectiveRecords],
  );

  const {
    canManagePreferred,
    savedIds,
    feedback: preferredFeedback,
    isHospitalSaved,
    togglePreferredHospital,
  } = usePreferredHospitals(effectiveRecords);

  useDocumentTitle(
    resolution.status === 'found'
      ? `${resolution.hospital.name} | ${det.pageTitle}`
      : det.unavailablePageTitle,
  );

  const languageToggle = (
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
  );

  if (isHospitalLoading) {
    return (
      <Container className="py-8 sm:py-10">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: det.breadcrumbSearch, to: searchRoutePath },
                { label: det.breadcrumbDetails },
              ]}
            />
            {languageToggle}
          </div>
          <LoadingState
            title={language === 'hi' ? 'अस्पताल विवरण लोड हो रहा है...' : 'Loading hospital details...'}
          />
        </div>
      </Container>
    );
  }

  if (resolution.status === 'unavailable') {
    return (
      <Container className="py-8 sm:py-10">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              items={[
                { label: det.breadcrumbSearch, to: searchRoutePath },
                { label: det.breadcrumbDetails },
              ]}
            />
            {languageToggle}
          </div>

          <h1 className="sr-only">{det.unavailableHeading}</h1>

          <EmptyState
            icon={<Building2 className="h-6 w-6" />}
            title={det.unavailableHeading}
            description={det.unavailableDescription}
            action={
              <Link
                to={searchRoutePath}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{det.backToSearchButton}</span>
              </Link>
            }
          />

          <Alert variant="warning" title={det.verificationDistinctionTitle}>
            {det.verificationDistinctionBody}
          </Alert>
        </div>
      </Container>
    );
  }

  const { hospital, telHref, directionsUrl, mapEmbedUrl } = resolution;
  const formattedVerifiedDate = formatVerifiedDate(hospital.lastVerifiedAt, language);
  const verificationSummary =
    language === 'hi'
      ? hospital.verifiedDetails.verificationSummaryHi
      : hospital.verifiedDetails.verificationSummary;

  return (
    <Container className="py-8 sm:py-10">
      <div className="space-y-6 sm:space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb
            items={[
              { label: det.breadcrumbSearch, to: searchRoutePath },
              { label: hospital.name },
            ]}
          />
          {languageToggle}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={searchRoutePath}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand-700 underline-offset-4 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{det.backToSearchButton}</span>
          </Link>

          {canManagePreferred && (
            <Link
              to={preferredRoutePath}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
            >
              <Heart className="h-4 w-4 text-brand-700" aria-hidden="true" />
              <span>{pref.viewPreferredLink(savedIds.length)}</span>
            </Link>
          )}
        </div>

        {preferredFeedback?.kind === 'saved' && (
          <Alert variant="success" role="status">
            {pref.feedbackSaved}
          </Alert>
        )}
        {preferredFeedback?.kind === 'removed' && (
          <Alert variant="info" role="status">
            {pref.feedbackRemoved}
          </Alert>
        )}
        {preferredFeedback?.kind === 'ineligible' && (
          <Alert variant="warning" role="alert">
            {pref.feedbackIneligible}
          </Alert>
        )}
        {preferredFeedback?.kind === 'storage_error' && (
          <Alert variant="danger" role="alert">
            {pref.storageUnavailableError}
          </Alert>
        )}

        {/* A. Hospital Identity */}
        <Section
          eyebrow={det.eyebrow}
          title={hospital.name}
          headingLevel="h1"
          surface="card"
          spacing="lg"
          className="border-t-4 border-t-brand-700 border-border-strong"
          actions={
            canManagePreferred ? (
              <Button
                type="button"
                variant={isHospitalSaved(hospital.id) ? 'secondary' : 'primary'}
                aria-pressed={isHospitalSaved(hospital.id)}
                aria-label={
                  isHospitalSaved(hospital.id)
                    ? pref.removeAriaLabel(hospital.name)
                    : pref.saveAriaLabel(hospital.name)
                }
                onClick={() => togglePreferredHospital(hospital.id)}
                leftIcon={
                  <Heart
                    className={isHospitalSaved(hospital.id) ? 'h-4 w-4 fill-current' : 'h-4 w-4'}
                    aria-hidden="true"
                  />
                }
              >
                {isHospitalSaved(hospital.id) ? pref.savedButton : pref.saveButton}
              </Button>
            ) : undefined
          }
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                {copy.verificationStatuses.verified}
              </Badge>
              <Badge variant="neutral">
                <span className="font-mono tabular-nums">
                  {det.pinLabel}: {hospital.pinCode}
                </span>
              </Badge>
            </div>

            <dl className="grid grid-cols-1 gap-4 rounded-xl border border-border-subtle bg-surface-subtle p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2 lg:col-span-4">
                <dt className="text-xs font-medium text-ink-muted">{det.addressLabel}</dt>
                <dd className="mt-1 flex items-start gap-2 font-medium text-ink-primary">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <span>{hospital.address}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-ink-muted">{det.districtLabel}</dt>
                <dd className="mt-1 font-medium text-ink-primary">{hospital.district}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-ink-muted">{det.stateLabel}</dt>
                <dd className="mt-1 font-medium text-ink-primary">{hospital.state}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-ink-muted">{det.pinLabel}</dt>
                <dd className="mt-1 font-mono font-medium text-ink-primary tabular-nums">
                  {hospital.pinCode}
                </dd>
              </div>
              {formattedVerifiedDate && (
                <div>
                  <dt className="text-xs font-medium text-ink-muted">{det.lastVerifiedLabel}</dt>
                  <dd className="mt-1 font-mono font-medium text-ink-primary tabular-nums">
                    {formattedVerifiedDate}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </Section>

        <Grid cols={1} lgCols={2} gap="md">
          {/* B. Contact Information */}
          <Card as="section" padding="lg" className="space-y-4">
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-ink-primary sm:text-lg">
                {det.contactSectionTitle}
              </h2>
            </div>

            {telHref && hospital.phone ? (
              <div className="space-y-3">
                <dl className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5 text-sm">
                  <dt className="text-xs text-ink-muted">{det.phoneLabel}</dt>
                  <dd className="mt-1 font-mono text-base font-semibold text-ink-primary tabular-nums">
                    {hospital.phone.trim()}
                  </dd>
                </dl>
                <a
                  href={telHref}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>{det.callHospitalButton}</span>
                </a>
              </div>
            ) : (
              <p className="rounded-lg border border-border-subtle bg-surface-subtle p-4 text-sm leading-relaxed text-ink-secondary">
                {det.phoneUnavailable}
              </p>
            )}
          </Card>

          {/* D. Hospital Information & Verification Disclosure */}
          <Card as="section" padding="lg" className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-ink-primary sm:text-lg">
                {det.infoSectionTitle}
              </h2>
            </div>

            <dl className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5 text-sm">
              <dt className="text-xs text-ink-muted">{det.verificationSummaryLabel}</dt>
              <dd className="mt-1 leading-relaxed text-ink-primary">{verificationSummary}</dd>
            </dl>

            <Alert variant="warning" title={det.verificationDistinctionTitle}>
              {det.verificationDistinctionBody}
            </Alert>
          </Card>
        </Grid>

        {/* C. Map and Directions */}
        <Card as="section" padding="lg" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Navigation className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-ink-primary sm:text-lg">
                {det.mapSectionTitle}
              </h2>
            </div>

            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
              >
                <span>{det.directionsButton}</span>
                <ExternalLink className="h-4 w-4 text-brand-700" aria-hidden="true" />
              </a>
            )}
          </div>

          {mapEmbedUrl && directionsUrl && hospital.latitude !== undefined && hospital.longitude !== undefined ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface-subtle">
                <iframe
                  title={det.mapIframeTitle(hospital.name)}
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-72 w-full border-0 sm:h-80"
                />
              </div>
              <p className="font-mono text-xs text-ink-muted tabular-nums">
                {det.coordinatesLabel}: {hospital.latitude}, {hospital.longitude}
              </p>
            </div>
          ) : (
            <p className="rounded-lg border border-border-subtle bg-surface-subtle p-4 text-sm leading-relaxed text-ink-secondary">
              {det.mapUnavailable}
            </p>
          )}
        </Card>
      </div>
    </Container>
  );
}
