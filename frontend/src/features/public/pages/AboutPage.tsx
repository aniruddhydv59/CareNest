import { Link } from 'react-router';
import { ArrowRight, CheckCircle2, Lock, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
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
} from '@/components';
import { useLanguage } from '@/context';
import { PUBLIC_SITE_COPY } from '@/data';
import { useDocumentTitle } from '@/hooks';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';

/**
 * Module A2 — About Us Page ("/about").
 */
export function AboutPage() {
  const { language } = useLanguage();
  const copy = PUBLIC_PAGES_COPY[language].about;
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
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="brand" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
              {copy.badges[0]}
            </Badge>
            <Badge variant="info">{copy.badges[1]}</Badge>
            <Badge variant="neutral">{copy.badges[2]}</Badge>
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {copy.intro}
          </p>
        </div>
      </Section>

      <Alert variant="info" title={copy.disclosureTitle}>
        {disclosures.independentPlatform} {disclosures.noGovernmentAffiliation}{' '}
        {disclosures.noUnverifiedInsurerPartnership}
      </Alert>

      <Grid cols={1} lgCols={2} gap="md">
        <Card padding="md" className="space-y-4 border-border-strong border-t-2 border-t-accent-green">
          <div className="flex items-center gap-2.5 border-b border-border-subtle pb-3">
            <CheckCircle2 className="h-5 w-5 text-status-success-accent" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink-primary">{copy.providesTitle}</h2>
          </div>
          <ul className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
            {copy.providesItems.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-status-success-accent"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="md" className="space-y-4 border-border-strong border-t-2 border-t-accent-saffron">
          <div className="flex items-center gap-2.5 border-b border-border-subtle pb-3">
            <ShieldAlert className="h-5 w-5 text-status-warning-accent" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink-primary">{copy.notTitle}</h2>
          </div>
          <ul className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
            {copy.notItems.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <XCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-status-danger-accent"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </Grid>

      <Section title={copy.architectureTitle} description={copy.architectureDesc} spacing="none">
        <Grid cols={1} lgCols={2} gap="md">
          {copy.portals.map((item) => (
            <Card key={item.portal} padding="md" className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardHeader>
                  <CardTitle as="h3" className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-brand-700" aria-hidden="true" />
                    <span>{item.portal}</span>
                  </CardTitle>
                </CardHeader>
                <span className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-xs text-ink-secondary">
                  {item.scope}
                </span>
              </div>
              <CardDescription>{item.summary}</CardDescription>
            </Card>
          ))}
        </Grid>
      </Section>

      <Card variant="subtle" padding="md">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-ink-primary">{copy.ctaTitle}</h2>
            <p className="text-sm text-ink-secondary">{copy.ctaDesc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={ROUTES.public.howItWorks}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              <span>{copy.ctaHowItWorks}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={ROUTES.legal.disclaimer}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
            >
              <span>{copy.ctaDisclaimer}</span>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
