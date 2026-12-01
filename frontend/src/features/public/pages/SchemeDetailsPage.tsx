import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Card,
  ErrorState,
  Grid,
  Section,
} from '@/components';
import { useCitizenSession, useLanguage } from '@/context';
import { PUBLIC_SITE_COPY, getOwnerApprovedSchemeById, localizeScheme, type MockHealthScheme } from '@/data';
import { useDocumentTitle } from '@/hooks';
import { formatInrCurrency } from '@/utils';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';
import { mapLiveSchemeToUi } from '../data/catalogAdapters';
import { catalogApi, type SchemeItem } from '@/services/api';

/**
 * Module A8 — Scheme Details Page ("/schemes/:schemeId").
 * Enforces owner-approved lookup and bilingual EN/HI copy.
 */
export function SchemeDetailsPage() {
  const { schemeId = '' } = useParams();
  const { language } = useLanguage();
  const { sessionStatus } = useCitizenSession();
  const copy = PUBLIC_PAGES_COPY[language].schemes;
  const common = PUBLIC_PAGES_COPY[language].common;
  const disclosures = PUBLIC_SITE_COPY[language].disclosures;

  const rawScheme = getOwnerApprovedSchemeById(schemeId);
  const [liveScheme, setLiveScheme] = useState<SchemeItem | null>(null);
  const [resolvedSlug, setResolvedSlug] = useState<string | null>(null);
  const isLoadingLive = Boolean(schemeId) && !rawScheme && resolvedSlug !== schemeId;

  useEffect(() => {
    if (!schemeId || rawScheme) {
      return;
    }
    let cancelled = false;
    catalogApi
      .getSchemeBySlug(schemeId)
      .then((res) => {
        if (!cancelled) {
          if (res.success && res.data) {
            setLiveScheme(res.data);
          }
          setResolvedSlug(schemeId);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedSlug(schemeId);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [schemeId, rawScheme]);

  const scheme: MockHealthScheme | undefined = useMemo(() => {
    if (rawScheme) {
      return localizeScheme(rawScheme, language);
    }
    if (liveScheme) {
      return mapLiveSchemeToUi(liveScheme, language);
    }
    return undefined;
  }, [rawScheme, liveScheme, language]);

  useDocumentTitle(scheme ? scheme.name : copy.notFoundPageTitle);

  if (!scheme && isLoadingLive) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: common.home, to: ROUTES.public.home },
            { label: copy.breadcrumb, to: ROUTES.public.healthSchemes },
            { label: schemeId },
          ]}
        />
        <Card padding="lg" className="text-center">
          <p className="text-sm font-medium text-ink-secondary">
            {language === 'hi' ? 'योजना विवरण लोड हो रहा है...' : 'Loading scheme details...'}
          </p>
        </Card>
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: common.home, to: ROUTES.public.home },
            { label: copy.breadcrumb, to: ROUTES.public.healthSchemes },
            { label: copy.notFoundPageTitle },
          ]}
        />
        <h1 className="sr-only">{copy.notFoundTitle}</h1>
        <ErrorState
          title={copy.notFoundTitle}
          description={copy.notFoundDesc}
          details={`schemeId: ${schemeId || '(empty)'}`}
        />
        <div>
          <Link
            to={ROUTES.public.healthSchemes}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.backToApprovedSchemes}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <Breadcrumb
        items={[
          { label: common.home, to: ROUTES.public.home },
          { label: copy.breadcrumb, to: ROUTES.public.healthSchemes },
          { label: scheme.name },
        ]}
      />

      <Section
        eyebrow={`${scheme.categoryLabel} · ${scheme.code}`}
        title={scheme.name}
        headingLevel="h1"
        description={scheme.summary}
        actions={
          <Link
            to={ROUTES.public.healthSchemes}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.allApprovedSchemes}</span>
          </Link>
        }
        surface="card"
        spacing="lg"
        className="border-t-4 border-t-brand-700 border-border-strong"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
              {copy.ownerApprovedBadge}
            </Badge>
            <Badge variant="neutral">
              {copy.benefitCapLabel}: {formatInrCurrency(scheme.indicativeBenefitCapInr)}
            </Badge>
          </div>

          <Grid cols={1} mdCols={3} gap="md">
            <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
              <p className="text-xs text-ink-muted">{copy.coverageScopeLabel}</p>
              <p className="mt-1 text-sm font-semibold text-ink-primary">{scheme.coverageScope}</p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
              <p className="text-xs text-ink-muted">{copy.regionScopeLabel}</p>
              <p className="mt-1 text-sm font-semibold text-ink-primary">{scheme.regionScope}</p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
              <p className="text-xs text-ink-muted">{copy.assistanceTypeLabel}</p>
              <p className="mt-1 text-sm font-semibold text-ink-primary">{scheme.assistanceType}</p>
            </div>
          </Grid>
        </div>
      </Section>


      <Grid cols={1} lgCols={2} gap="md">
        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink-primary">{copy.eligibilityHeading}</h2>
          </div>
          <ul className="space-y-2 text-sm leading-relaxed text-ink-secondary">
            {scheme.eligibilityCriteria.map((criterion) => (
              <li key={criterion} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-status-success-accent"
                  aria-hidden="true"
                />
                <span>{criterion}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink-primary">{copy.requiredDocsHeading}</h2>
          </div>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary">
            {scheme.requiredDocuments.map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
        </Card>
      </Grid>

      <Card padding="md" className="space-y-3">
        <h2 className="text-base font-semibold text-ink-primary">{copy.disclosuresHeading}</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-secondary">
          {scheme.importantDisclosures.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </Card>

      <Alert variant="info" title={copy.prepareTitle}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs sm:text-sm">
            {copy.prepareDesc} {disclosures.noOutcomeGuarantee}
          </p>
          {sessionStatus === 'active' ? (
            <Link
              to="/dashboard/applications"
              state={{ schemeId: scheme.id, schemeName: scheme.name }}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              {language === 'hi' ? 'आवेदन करें' : 'Apply for Scheme'}
            </Link>
          ) : (
            <Link
              to={ROUTES.auth.login}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              {copy.goToCitizenLogin}
            </Link>
          )}
        </div>
      </Alert>
    </div>
  );
}
