import { Link } from 'react-router';
import {
  ArrowRight,
  Clock,
  CreditCard,
  FileCheck2,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Grid,
  Section,
  SimulationBanner,
} from '@/components';
import { useLanguage } from '@/context';
import { PUBLIC_SITE_COPY } from '@/data';
import { useDocumentTitle } from '@/hooks';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';

const LIFECYCLE_ICONS = [FileCheck2, Users, CreditCard, Clock, UserCheck] as const;

/**
 * Module A3 — How It Works Page ("/how-it-works").
 */
export function HowItWorksPage() {
  const { language } = useLanguage();
  const copy = PUBLIC_PAGES_COPY[language].howItWorks;
  const common = PUBLIC_PAGES_COPY[language].common;
  const disclosures = PUBLIC_SITE_COPY[language].disclosures;

  useDocumentTitle(copy.pageTitle);

  return (
    <div className="space-y-8">
      <Breadcrumb
        items={[
          { label: common.home, to: ROUTES.public.home },
          { label: copy.breadcrumb },
        ]}
      />

      <Section
        eyebrow={copy.eyebrow}
        title={copy.title}
        headingLevel="h1"
        description={copy.description}
        surface="card"
        spacing="lg"
        className="border-t-4 border-t-brand-700 border-border-strong"
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="brand">{copy.badges[0]}</Badge>
          <Badge variant="warning">{copy.badges[1]}</Badge>
          <Badge variant="neutral">{copy.badges[2]}</Badge>
        </div>
      </Section>

      <SimulationBanner />

      <Section title={copy.stepsTitle} description={copy.stepsDesc} spacing="none">
        <ol className="space-y-4">
          {copy.steps.map((step, idx) => {
            const Icon = LIFECYCLE_ICONS[idx] ?? FileCheck2;
            return (
              <li key={step.number}>
                <Card padding="md" className="border-border-strong border-l-4 border-l-brand-700">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-700 font-mono text-sm font-bold text-ink-inverse">
                        {step.number}
                      </span>
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 sm:hidden">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="text-base font-semibold text-ink-primary">{step.title}</h3>
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        {step.description}
                      </p>
                    </div>
                    <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 sm:inline-flex">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                </Card>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section title={copy.feeVsPremiumTitle} description={copy.feeVsPremiumDesc} spacing="none">
        <Grid cols={1} lgCols={2} gap="md">
          <Card padding="md" className="space-y-3 border-brand-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="brand">{copy.feeBadge}</Badge>
              <span className="font-mono text-lg font-bold text-brand-800 tabular-nums">
                {copy.feeOneTime}
              </span>
            </div>
            <CardHeader>
              <CardTitle as="h3">{copy.feeCardTitle}</CardTitle>
              <CardDescription>{disclosures.separateVerificationFee}</CardDescription>
            </CardHeader>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
              {copy.feeBullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>

          <Card padding="md" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="secondary">{copy.premiumBadge}</Badge>
              <span className="text-sm font-semibold text-ink-secondary">
                {copy.premiumChargeLabel}
              </span>
            </div>
            <CardHeader>
              <CardTitle as="h3">{copy.premiumCardTitle}</CardTitle>
              <CardDescription>{disclosures.conditionalCardIssuance}</CardDescription>
            </CardHeader>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
              {copy.premiumBullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </Grid>
      </Section>

      <Alert variant="warning" title={copy.commsAlertTitle}>
        {disclosures.noStandaloneNotifications}
      </Alert>

      <Card variant="subtle" padding="md">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-ink-primary">{copy.ctaTitle}</h2>
              <p className="text-sm text-ink-secondary">{copy.ctaDesc}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={ROUTES.public.insurancePlans}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              <span>{copy.ctaExplorePlans}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={ROUTES.legal.refundCancellationPolicy}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
            >
              <span>{copy.ctaRefundPolicy}</span>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
