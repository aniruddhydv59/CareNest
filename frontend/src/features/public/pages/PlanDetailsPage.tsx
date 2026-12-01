import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, CheckCircle2, Scale, ShieldAlert } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Card,
  ErrorState,
  Grid,
  Section,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@/components';
import { useLanguage } from '@/context';
import { PUBLIC_SITE_COPY, getPlanById, localizePlan } from '@/data';
import { useDocumentTitle } from '@/hooks';
import { formatInrCurrency } from '@/utils';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';
import { mapLivePlanToUi } from '../data/catalogAdapters';
import { catalogApi, type PlanItem } from '@/services/api';

/**
 * Module A5 — Plan Details Page ("/plans/:planId").
 */
export function PlanDetailsPage() {
  const { planId = '' } = useParams();
  const { language } = useLanguage();
  const copy = PUBLIC_PAGES_COPY[language].plans;
  const common = PUBLIC_PAGES_COPY[language].common;
  const disclosures = PUBLIC_SITE_COPY[language].disclosures;

  const rawPlan = getPlanById(planId);
  const [livePlan, setLivePlan] = useState<PlanItem | null>(null);
  const [resolvedSlug, setResolvedSlug] = useState<string | null>(null);
  const isLoadingLive = Boolean(planId) && !rawPlan && resolvedSlug !== planId;

  useEffect(() => {
    if (!planId) {
      return;
    }
    let cancelled = false;
    catalogApi
      .getPlanBySlug(planId)
      .then((res) => {
        if (!cancelled) {
          if (res.success && res.data) {
            setLivePlan(res.data);
          }
          setResolvedSlug(planId);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedSlug(planId);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [planId]);

  const plan = useMemo(() => {
    if (livePlan && livePlan.slug === planId) {
      return mapLivePlanToUi(livePlan, language);
    }
    return rawPlan ? localizePlan(rawPlan, language) : undefined;
  }, [livePlan, planId, rawPlan, language]);

  useDocumentTitle(plan ? plan.name : copy.notFoundPageTitle);

  if (!plan && isLoadingLive) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: common.home, to: ROUTES.public.home },
            { label: copy.breadcrumb, to: ROUTES.public.insurancePlans },
            { label: planId },
          ]}
        />
        <Card padding="lg" className="text-center">
          <p className="text-sm font-medium text-ink-secondary">
            {language === 'hi' ? 'बीमा प्लान विवरण लोड हो रहा है...' : 'Loading plan details...'}
          </p>
        </Card>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: common.home, to: ROUTES.public.home },
            { label: copy.breadcrumb, to: ROUTES.public.insurancePlans },
            { label: copy.notFoundPageTitle },
          ]}
        />
        <h1 className="sr-only">{copy.notFoundTitle}</h1>
        <ErrorState
          title={copy.notFoundTitle}
          description={copy.notFoundDesc}
          details={`${copy.requestedIdLabel} ${planId || '(empty)'}`}
        />
        <div>
          <Link
            to={ROUTES.public.insurancePlans}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.backToPlans}</span>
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
          { label: copy.breadcrumb, to: ROUTES.public.insurancePlans },
          { label: plan.name },
        ]}
      />

      <Section
        eyebrow={`${plan.categoryLabel} · ${plan.code}`}
        title={plan.name}
        headingLevel="h1"
        description={plan.summary}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`${ROUTES.public.comparePlans}?ids=${plan.id}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
              <span>{copy.compareWithAnother}</span>
            </Link>
            <Link
              to={ROUTES.public.insurancePlans}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{copy.allPlans}</span>
            </Link>
          </div>
        }
        surface="card"
        spacing="lg"
        className="border-t-4 border-t-brand-700 border-border-strong"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{plan.providerLabel}</Badge>
            <Badge variant="info">
              {copy.waitingPeriodLabel}: {copy.monthsUnit(plan.waitingPeriodMonths)}
            </Badge>
            <Badge variant="neutral">
              {copy.copayLabel}: {plan.copayPercent}%
            </Badge>
          </div>

          <Grid cols={1} mdCols={3} gap="md">
            <div className="rounded-lg border border-border-subtle bg-surface-subtle p-4">
              <p className="text-xs text-ink-muted">{common.sumInsured}</p>
              <p className="mt-1 text-xl font-bold text-ink-primary tabular-nums">
                {formatInrCurrency(plan.sumInsuredInr)}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-subtle p-4">
              <p className="text-xs text-ink-muted">{common.indicativePerYear}</p>
              <p className="mt-1 text-xl font-bold text-brand-800 tabular-nums">
                {formatInrCurrency(plan.indicativeAnnualPremiumInr)}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-subtle p-4">
              <p className="text-xs text-ink-muted">{copy.eligibilityLabel}</p>
              <p className="mt-1 text-sm font-medium text-ink-primary">{plan.eligibilitySummary}</p>
            </div>
          </Grid>
        </div>
      </Section>


      <Tabs defaultValue="overview">
        <TabList ariaLabel={plan.name}>
          <Tab value="overview">{copy.overviewTab}</Tab>
          <Tab value="highlights">{copy.highlightsTab}</Tab>
          <Tab value="exclusions">{copy.exclusionsTab}</Tab>
        </TabList>

        <TabPanel value="overview">
          <Card padding="md" className="space-y-4">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
                <dt className="text-xs text-ink-muted">{copy.roomRentLabel}</dt>
                <dd className="mt-1 text-sm font-semibold text-ink-primary">{plan.roomRentRule}</dd>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
                <dt className="text-xs text-ink-muted">{copy.prePostLabel}</dt>
                <dd className="mt-1 text-sm font-semibold text-ink-primary">
                  {plan.preHospitalizationDays > 0
                    ? copy.daysLabel(plan.preHospitalizationDays, plan.postHospitalizationDays)
                    : copy.fixedBenefitNa}
                </dd>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
                <dt className="text-xs text-ink-muted">{copy.dayCareLabel}</dt>
                <dd className="mt-1 text-sm font-semibold text-ink-primary">
                  {plan.dayCareCovered ? copy.included : copy.notApplicable}
                </dd>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
                <dt className="text-xs text-ink-muted">{copy.annualCheckupLabel}</dt>
                <dd className="mt-1 text-sm font-semibold text-ink-primary">
                  {plan.annualCheckupIncluded ? copy.included : copy.notIncluded}
                </dd>
              </div>
            </dl>
          </Card>
        </TabPanel>

        <TabPanel value="highlights">
          <Card padding="md">
            <ul className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
              {plan.keyHighlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-status-success-accent"
                    aria-hidden="true"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </Card>
        </TabPanel>

        <TabPanel value="exclusions">
          <Card padding="md" className="space-y-4">
            <ul className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
              {plan.exclusions.map((exclusion) => (
                <li key={exclusion} className="flex items-start gap-2.5">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-status-warning-accent"
                    aria-hidden="true"
                  />
                  <span>{exclusion}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border-subtle pt-4">
              <h2 className="text-sm font-semibold text-ink-primary">
                {copy.underwritingNotesHeading}
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                {plan.underwritingNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      <Alert variant="warning" title={copy.feeReminderTitle}>
        {disclosures.separateVerificationFee} {disclosures.conditionalCardIssuance}
      </Alert>
    </div>
  );
}
