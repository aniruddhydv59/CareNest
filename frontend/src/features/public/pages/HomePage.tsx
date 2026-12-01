import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSearch,
  Globe,
  HelpCircle,
  Megaphone,
  Scale,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Grid,
  Section,
} from '@/components';
import { MEMBER_VERIFICATION_FEE_INR } from '@/constants';
import { useLanguage } from '@/context';
import {
  MOCK_INSURANCE_PLANS,
  PUBLIC_SITE_COPY,
  getOwnerApprovedSchemes,
  localizePlan,
  localizeScheme,
} from '@/data';
import { useDocumentTitle } from '@/hooks';
import { formatInrCurrency } from '@/utils';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';
import { mapLivePlanToUi, mapLiveSchemeToUi } from '../data/catalogAdapters';
import { catalogApi, type PlanItem, type SchemeItem } from '@/services/api';

const STEP_ICONS = [FileSearch, ClipboardCheck, Users] as const;

/**
 * Module A1 — CareNest Public Home Page ("/").
 */
export function HomePage() {
  const { language } = useLanguage();
  const copy = PUBLIC_PAGES_COPY[language].home;
  const common = PUBLIC_PAGES_COPY[language].common;
  const disclosures = PUBLIC_SITE_COPY[language].disclosures;
  const legalFooter = PUBLIC_SITE_COPY[language].layout.footer;

  useDocumentTitle(copy.pageTitle);

  const [livePlans, setLivePlans] = useState<PlanItem[]>([]);
  const [liveSchemes, setLiveSchemes] = useState<SchemeItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    catalogApi.getPlans().then((res) => {
      if (!cancelled && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setLivePlans(res.data);
      }
    });
    catalogApi.getSchemes().then((res) => {
      if (!cancelled && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setLiveSchemes(res.data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalPlansCount = livePlans.length > 0 ? livePlans.length : MOCK_INSURANCE_PLANS.length;

  const featuredPlans = useMemo(() => {
    if (livePlans.length > 0) {
      return livePlans.slice(0, 3).map((p) => mapLivePlanToUi(p, language));
    }
    return MOCK_INSURANCE_PLANS.slice(0, 3).map((p) => localizePlan(p, language));
  }, [livePlans, language]);

  const featuredSchemes = useMemo(() => {
    if (liveSchemes.length > 0) {
      return liveSchemes.slice(0, 4).map((s) => mapLiveSchemeToUi(s, language));
    }
    return getOwnerApprovedSchemes()
      .slice(0, 4)
      .map((s) => localizeScheme(s, language));
  }, [liveSchemes, language]);

  const heroPhotoAlt =
    language === 'hi'
      ? 'एक उज्ज्वल क्लिनिक में माता, पिता और बच्चे के साथ आत्मीयता से परामर्श करती भारतीय चिकित्सक'
      : 'Indian doctor consulting warmly with a mother, father, and child in a bright clinic';

  const quickServices = [
    {
      label: language === 'hi' ? 'नागरिक पंजीकरण' : 'Citizen Registration',
      to: ROUTES.auth.register,
      Icon: UserPlus,
    },
    {
      label: language === 'hi' ? 'स्वास्थ्य योजनाएँ' : 'Health Schemes',
      to: ROUTES.public.healthSchemes,
      Icon: ShieldCheck,
    },
    {
      label: language === 'hi' ? 'अस्पताल खोजक' : 'Hospital Finder',
      to: ROUTES.public.hospitalFinder,
      Icon: Building2,
    },
    {
      label: language === 'hi' ? 'सहायता व प्रश्न' : 'Help & FAQs',
      to: ROUTES.public.faqs,
      Icon: HelpCircle,
    },
  ] as const;

  const trustHighlights = [
    {
      Icon: ShieldCheck,
      title: `${formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} ${copy.feeLabel}`,
      sub: copy.feeSub,
    },
    {
      Icon: Clock,
      title: copy.windowValue,
      sub: copy.windowLabel,
    },
    {
      Icon: CheckCircle2,
      title: copy.badgeIndependent,
      sub: copy.badgeNonGov,
    },
    {
      Icon: Globe,
      title: language === 'hi' ? 'द्विभाषी सहायता' : 'Bilingual Assistance',
      sub: language === 'hi' ? 'English एवं हिन्दी उपलब्ध' : 'Available in English & हिन्दी',
    },
  ] as const;

  const schemeTileStyles = [
    'border-[#f3cfa0] bg-[#fff4e3] hover:bg-[#ffecd1]',
    'border-[#b7e2c4] bg-[#eaf8ef] hover:bg-[#dcf2e4]',
    'border-[#c9cef2] bg-[#eff1fc] hover:bg-[#e3e7fa]',
    'border-[#b5d6f0] bg-[#e9f4fc] hover:bg-[#dcecfb]',
  ] as const;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 3-Column Portal Hero: Left Messaging + Center Family Photo + Right 2x2 Quick Services */}
      <section
        aria-labelledby="home-hero-heading"
        className="rounded-lg border border-border-strong border-t-4 border-t-brand-700 bg-gradient-to-br from-[#eef4fc] via-white to-[#f1f8f3] p-5 shadow-card sm:p-6 lg:p-8"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
          <div className="space-y-4 md:col-span-7 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                {copy.badgeIndependent}
              </Badge>
              <Badge variant="info">{copy.badgeNonGov}</Badge>
            </div>

            <div className="space-y-2.5">
              <h1
                id="home-hero-heading"
                className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl"
              >
                {copy.heroTitle}
              </h1>
              <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                {copy.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={ROUTES.public.insurancePlans}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-brand-700 px-5 py-2.5 text-sm font-semibold text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
              >
                <span>{copy.explorePlansCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTES.public.comparePlans}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border-control bg-surface-card px-4 py-2.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
              >
                <Scale className="h-4 w-4 text-brand-700" aria-hidden="true" />
                <span>{copy.comparePlansCta}</span>
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 lg:col-span-4">
            <div className="overflow-hidden rounded-lg border border-border-strong bg-surface-card shadow-card">
              <picture>
                <source
                  type="image/webp"
                  srcSet="/images/hero-family-consultation-640.webp 640w, /images/hero-family-consultation.webp 1200w"
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 42vw, 400px"
                />
                <img
                  src="/images/hero-family-consultation.jpg"
                  alt={heroPhotoAlt}
                  width={1200}
                  height={896}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  className="aspect-[4/3] w-full object-cover object-center"
                />
              </picture>
            </div>
          </div>

          <div className="md:col-span-12 lg:col-span-3">
            <Card padding="sm" className="border-border-strong bg-surface-card/95 shadow-card">
              <h2 className="mb-3 border-b border-border-subtle pb-2 text-sm font-bold text-brand-900">
                {language === 'hi' ? 'त्वरित सेवाएँ' : 'Quick Services'}
              </h2>
              <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:grid-cols-2">
                {quickServices.map((svc) => {
                  const Icon = svc.Icon;
                  return (
                    <Link
                      key={svc.to}
                      to={svc.to}
                      className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface-subtle/70 p-2.5 text-center text-xs font-semibold text-brand-900 transition-colors duration-150 hover:border-brand-300 hover:bg-brand-50"
                    >
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-brand-700 text-ink-inverse">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="leading-tight">{svc.label}</span>
                    </Link>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 4-Column Portal Trust / Baseline Strip */}
      <section
        aria-label={copy.baselineTitle}
        className="rounded-lg border border-border-strong bg-surface-card px-4 py-4 shadow-xs sm:px-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trustHighlights.map((item) => {
            const Icon = item.Icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-brand-200 bg-brand-50 text-brand-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-brand-900">{item.title}</p>
                  <p className="text-xs leading-snug text-ink-secondary">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Schemes Pastel Grid (Left) + Important Notices Panel (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <section aria-labelledby="home-schemes-heading" className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="home-schemes-heading"
                className="text-lg font-bold tracking-tight text-brand-900 sm:text-xl"
              >
                {copy.schemesTitle}
              </h2>
              <p className="text-xs text-ink-secondary sm:text-sm">{copy.schemesDesc}</p>
            </div>
            <Link
              to={ROUTES.public.healthSchemes}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
            >
              <span>{copy.browseAllSchemes}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {featuredSchemes.map((scheme, idx) => (
              <Link
                key={scheme.id}
                to={`/schemes/${scheme.id}`}
                className={`flex min-h-36 flex-col justify-between rounded-lg border p-4 transition-colors duration-150 ${schemeTileStyles[idx % schemeTileStyles.length]}`}
              >
                <div className="space-y-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-surface-card text-brand-800 shadow-xs">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-bold leading-snug text-brand-950">{scheme.name}</h3>
                </div>
                <p className="mt-3 text-xs font-medium text-brand-800">
                  {copy.benefitCapLabel}{' '}
                  <span className="font-bold tabular-nums">
                    {formatInrCurrency(scheme.indicativeBenefitCapInr)}
                  </span>
                </p>
              </Link>
            ))}
          </div>
        </section>

        <aside aria-labelledby="home-notices-heading" className="lg:col-span-4">
          <Card
            padding="md"
            className="space-y-3 border-border-strong border-l-4 border-l-accent-saffron bg-surface-card"
          >
            <div className="flex items-center gap-2 border-b border-border-subtle pb-2.5">
              <Megaphone className="h-5 w-5 shrink-0 text-accent-saffron" aria-hidden="true" />
              <h2 id="home-notices-heading" className="text-base font-bold text-brand-900">
                {language === 'hi' ? 'महत्वपूर्ण सूचना' : 'Important Notices'}
              </h2>
            </div>

            <ul className="space-y-2 text-xs leading-relaxed text-ink-secondary">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-saffron" aria-hidden="true" />
                <span>{disclosures.independentPlatform}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-saffron" aria-hidden="true" />
                <span>{disclosures.noOutcomeGuarantee}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-saffron" aria-hidden="true" />
                <span>
                  {copy.feeLabel}: {formatInrCurrency(MEMBER_VERIFICATION_FEE_INR)} ({copy.windowValue})
                </span>
              </li>
            </ul>

            <div className="pt-1">
              <Link
                to={ROUTES.public.howItWorks}
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                <span>{copy.howItWorksLink}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Card>
        </aside>
      </div>


      <Section
        eyebrow={copy.workflowEyebrow}
        title={copy.workflowTitle}
        description={copy.workflowDesc}
        actions={
          <Link
            to={ROUTES.public.howItWorks}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
          >
            <span>{copy.workflowLink}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
        spacing="none"
      >
        <Grid cols={1} mdCols={2} lgCols={3} gap="md">
          {copy.workflowSteps.map((item, idx) => {
            const Icon = STEP_ICONS[idx] ?? FileSearch;
            return (
              <Card key={item.step} as="article" padding="md" className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-ink-muted">
                    {copy.stepPrefix} {item.step}
                  </span>
                </div>
                <CardHeader>
                  <CardTitle as="h3">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </Grid>
      </Section>

      <Section
        eyebrow={copy.plansEyebrow}
        title={copy.plansTitle}
        description={copy.plansDesc}
        actions={
          <Link
            to={ROUTES.public.insurancePlans}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
          >
            <span>{copy.viewAllPlans(totalPlansCount)}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
        spacing="none"
      >
        <Grid cols={1} mdCols={2} lgCols={3} gap="md">
          {featuredPlans.map((plan) => (
            <Card key={plan.id} as="article" padding="md" className="flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="secondary" size="sm">
                    {plan.categoryLabel}
                  </Badge>
                  <span className="font-mono text-xs text-ink-muted">{plan.code}</span>
                </div>
                <CardHeader>
                  <CardTitle as="h3">{plan.name}</CardTitle>
                  <CardDescription>{plan.summary}</CardDescription>
                </CardHeader>
                <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border-subtle bg-surface-subtle p-3">
                  <div>
                    <dt className="text-xs text-ink-muted">{common.sumInsured}</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-ink-primary tabular-nums">
                      {formatInrCurrency(plan.sumInsuredInr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">{common.indicativePerYear}</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-brand-800 tabular-nums">
                      {formatInrCurrency(plan.indicativeAnnualPremiumInr)}
                    </dd>
                  </div>
                </dl>
              </div>

              <CardFooter className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
                <Link
                  to={`/plans/${plan.id}`}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3.5 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
                >
                  <span>{common.viewDetails}</span>
                </Link>
                <Link
                  to={`${ROUTES.public.comparePlans}?ids=${plan.id}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border-strong px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
                >
                  {common.compare}
                </Link>
              </CardFooter>
            </Card>
          ))}
        </Grid>
      </Section>

      <Grid cols={1} lgCols={2} gap="md">
        <Card padding="md" className="flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <Badge variant="brand" size="sm">
                {copy.hospitalBadge}
              </Badge>
            </div>
            <CardHeader>
              <CardTitle as="h2" className="text-lg">
                {copy.hospitalTitle}
              </CardTitle>
              <CardDescription>{copy.hospitalDesc}</CardDescription>
            </CardHeader>
          </div>
          <div>
            <Link
              to={ROUTES.public.hospitalFinder}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
            >
              <span>{copy.hospitalCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>

        <Card padding="md" className="flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <Badge variant="brand" size="sm">
                {copy.faqBadge}
              </Badge>
            </div>
            <CardHeader>
              <CardTitle as="h2" className="text-lg">
                {copy.faqTitle}
              </CardTitle>
              <CardDescription>{copy.faqDesc}</CardDescription>
            </CardHeader>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={ROUTES.public.faqs}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              <span>{copy.faqCta}</span>
            </Link>
            <Link
              to={ROUTES.public.contact}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
            >
              <span>{copy.contactCta}</span>
            </Link>
          </div>
        </Card>
      </Grid>

      <Section
        title={copy.commitmentsTitle}
        description={copy.commitmentsDesc}
        surface="card"
        spacing="md"
      >
        <Grid cols={1} lgCols={2} gap="md">
          {copy.commitments.map((item) => (
            <div
              key={item.title}
              className="rounded-lg border border-border-subtle bg-surface-subtle p-4"
            >
              <h3 className="text-sm font-semibold text-ink-primary">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.detail}</p>
            </div>
          ))}
        </Grid>
        <CardContent className="mt-4">
          <Alert variant="info" title={copy.legalAlertTitle}>
            {copy.legalAlertPrefix}{' '}
            <Link
              to={ROUTES.legal.disclaimer}
              className="font-medium underline underline-offset-2 hover:text-brand-800"
            >
              {legalFooter.disclaimer}
            </Link>
            {copy.legalAlertComma}{' '}
            <Link
              to={ROUTES.legal.refundCancellationPolicy}
              className="font-medium underline underline-offset-2 hover:text-brand-800"
            >
              {legalFooter.refundPolicy}
            </Link>
            {copy.legalAlertAnd}{' '}
            <Link
              to={ROUTES.legal.privacyPolicy}
              className="font-medium underline underline-offset-2 hover:text-brand-800"
            >
              {legalFooter.privacyPolicy}
            </Link>
            .
          </Alert>
        </CardContent>
      </Section>
    </div>
  );
}
