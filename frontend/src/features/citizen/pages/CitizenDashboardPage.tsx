import { Link } from 'react-router';
import {
  ArrowRight,
  Building2,
  Clock,
  CreditCard,
  FileText,
  FolderClock,
  HeartHandshake,
  Info,
  Settings,
  ShieldAlert,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Grid,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { CITIZEN_COPY, type CitizenModuleKey } from '../data/citizenCopy';
import {
  calculateProfileCompletion,
  useCitizenDemoStore,
} from '../data/citizenDemoState';
import {
  computeRemainingVerificationDays,
  formatTimestamp,
} from '../data/citizenVerification';
import { CITIZEN_VERIFICATION_COPY } from '../data/citizenVerificationCopy';

const MODULE_ICONS: Record<CitizenModuleKey, typeof User> = {
  profile: User,
  family: Users,
  documents: FileText,
  verification: ShieldCheck,
  settings: Settings,
};

const UPCOMING_MODULE_KEYS: readonly CitizenModuleKey[] = [
  'profile',
  'family',
  'documents',
  'verification',
  'settings',
];

/**
 * Module C1 — Citizen Dashboard Overview ("/dashboard").
 * Phase 3.3 scope: personalized greeting, verification/payment/30-day workflow info cards,
 * quick navigation to Phase 3.x placeholders, next-step guidance, and clear demo notices.
 */
export function CitizenDashboardPage() {
  const { language } = useLanguage();
  const copy = CITIZEN_COPY[language];
  const overview = copy.overview;
  const verificationCopy = CITIZEN_VERIFICATION_COPY[language];
  const { profile, familyMembers, documents, verification } = useCitizenDemoStore();

  useDocumentTitle(overview.pageTitle);

  const displayName = profile.isFallbackSession ? copy.fallbackName : profile.fullName;
  const completion = calculateProfileCompletion(profile);
  const isPaymentSuccessful =
    verification.paymentStatus === 'payment_successful' &&
    Boolean(verification.paidAtIso) &&
    Boolean(verification.deadlineIso);
  const remainingDays =
    isPaymentSuccessful && verification.deadlineIso
      ? computeRemainingVerificationDays(verification.deadlineIso)
      : null;

  const verificationBadgeVariant =
    verification.paymentStatus === 'payment_successful'
      ? 'success'
      : verification.paymentStatus === 'payment_pending'
        ? 'warning'
        : verification.paymentStatus === 'payment_failed'
          ? 'danger'
          : 'neutral';

  const verificationStatusLabel = verificationCopy.common.statuses[verification.paymentStatus];

  const moduleStatusBadges: Record<CitizenModuleKey, string> = {
    profile: `${completion.percentage}%`,
    family:
      language === 'hi'
        ? `${familyMembers.length + 1} सदस्य`
        : `${familyMembers.length + 1} Member${familyMembers.length === 0 ? '' : 's'}`,
    documents:
      language === 'hi'
        ? `${documents.length} फ़ाइलें`
        : `${documents.length} File${documents.length === 1 ? '' : 's'}`,
    verification: verificationStatusLabel,
    settings: copy.modeBadge,
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <Section
        eyebrow={overview.eyebrow}
        title={overview.welcomeHeading(displayName)}
        headingLevel="h1"
        description={overview.welcomeSubtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info" icon={<Info className="h-3.5 w-3.5" />}>
            {copy.modeBadge}
          </Badge>
          <Badge variant="neutral">
            <span className="font-mono tabular-nums">{profile.maskedMobile}</span>
          </Badge>
          {profile.districtLabel && profile.stateLabel && (
            <Badge variant="brand">
              {profile.districtLabel}, {profile.stateLabel}
            </Badge>
          )}
        </div>
      </Section>

      <Alert variant="info" title={overview.noticeTitle}>
        {overview.noticeBody}
      </Alert>

      {profile.isFallbackSession && (
        <Alert variant="warning" title={overview.fallbackBannerTitle}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{overview.fallbackBannerBody}</span>
            <Link
              to={ROUTES.auth.register}
              className="inline-flex min-h-11 shrink-0 items-center gap-1 font-semibold text-brand-800 underline underline-offset-4 hover:text-brand-900"
            >
              <span>{overview.fallbackRegisterLink}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Alert>
      )}

      {/* Status & Workflow Information Cards */}
      <Grid cols={1} mdCols={2} lgCols={3} gap="md">
        <Card
          as="article"
          padding="md"
          className="flex flex-col justify-between gap-4 border-border-strong border-t-4 border-t-brand-700"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant={verificationBadgeVariant} size="sm">
                {verificationStatusLabel}
              </Badge>
            </div>
            <CardHeader>
              <CardTitle as="h2">{overview.cards.verificationTitle}</CardTitle>
              <CardDescription>
                {isPaymentSuccessful
                  ? verificationCopy.overview.timelineNoGuarantee
                  : overview.cards.verificationSummary}
              </CardDescription>
            </CardHeader>
          </div>
          <p className="border-t border-border-subtle pt-3 text-xs leading-relaxed text-ink-muted">
            {overview.cards.verificationFootnote}
          </p>
        </Card>

        <Card
          as="article"
          padding="md"
          className="flex flex-col justify-between gap-4 border-border-strong border-t-4 border-t-brand-700"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-secondary-200 bg-secondary-50 text-secondary-700">
                <CreditCard className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant={verificationBadgeVariant} size="sm">
                {verificationStatusLabel}
              </Badge>
            </div>
            <CardHeader>
              <CardTitle as="h2">{overview.cards.paymentTitle}</CardTitle>
              <CardDescription>
                {isPaymentSuccessful && verification.receiptReference
                  ? `${verificationCopy.common.feeAmount} ${verificationCopy.common.feeCurrency} · ${verification.receiptReference}`
                  : overview.cards.paymentSummary}
              </CardDescription>
            </CardHeader>
          </div>
          <div className="border-t border-border-subtle pt-3 text-xs leading-relaxed text-ink-muted">
            <Link
              to={
                isPaymentSuccessful
                  ? '/dashboard/verification/receipt'
                  : '/dashboard/verification'
              }
              className="inline-flex items-center gap-1 font-semibold text-brand-700 underline-offset-4 hover:underline"
            >
              <span>
                {isPaymentSuccessful
                  ? verificationCopy.overview.viewReceiptButton
                  : overview.cards.paymentFootnote}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </Card>

        <Card
          as="article"
          padding="md"
          className="flex flex-col justify-between gap-4 border-border-strong border-t-4 border-t-brand-700 md:col-span-2 lg:col-span-1"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-status-info-border bg-status-info-bg text-status-info-accent">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant={isPaymentSuccessful ? 'brand' : 'info'} size="sm">
                {isPaymentSuccessful && remainingDays !== null
                  ? verificationCopy.overview.remainingDaysLabel(remainingDays)
                  : overview.cards.windowBadge}
              </Badge>
            </div>
            <CardHeader>
              <CardTitle as="h2">{overview.cards.windowTitle}</CardTitle>
              <CardDescription>
                {isPaymentSuccessful && verification.deadlineIso
                  ? `${verificationCopy.overview.deadlineLabel}: ${formatTimestamp(verification.deadlineIso, language)}`
                  : overview.cards.windowSummary}
              </CardDescription>
            </CardHeader>
          </div>
          <p className="border-t border-border-subtle pt-3 text-xs leading-relaxed text-ink-muted">
            {overview.cards.windowFootnote}
          </p>
        </Card>
      </Grid>

      {/* Primary Healthcare Services */}
      <Section
        title={language === 'hi' ? 'नागरिक स्वास्थ्य सेवाएं' : 'Healthcare Services & Programs'}
        description={
          language === 'hi'
            ? 'योजनाओं के लिए आवेदन करें, अस्पताल खोजें और अपनी आवेदन स्थिति ट्रैक करें।'
            : 'Explore approved schemes, locate network hospitals, and track your applications.'
        }
        spacing="none"
      >
        <Grid cols={1} smCols={2} lgCols={3} gap="md">
          <Card
            as="article"
            padding="md"
            className="flex flex-col justify-between gap-4 border-brand-300 bg-brand-50/30 transition-all hover:border-brand-500 hover:shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-200 bg-brand-100 text-brand-800">
                  <FolderClock className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="brand" size="sm">
                  {language === 'hi' ? 'आवेदन स्थिति' : 'Active Status'}
                </Badge>
              </div>
              <CardHeader>
                <CardTitle as="h3">
                  {language === 'hi' ? 'मेरे आवेदन' : 'My Applications'}
                </CardTitle>
                <CardDescription>
                  {language === 'hi'
                    ? 'अपने स्वास्थ्य योजना आवेदनों की प्रगति, रेफरेंस ID और अधिकारी टिप्पणियां देखें।'
                    : 'Track submitted scheme applications, review progress, and view administrative updates.'}
                </CardDescription>
              </CardHeader>
            </div>
            <CardFooter className="border-t border-brand-100 pt-3">
              <Link
                to="/dashboard/applications"
                className="inline-flex min-h-11 w-full items-center justify-between rounded-lg bg-brand-700 px-3.5 text-sm font-semibold text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
              >
                <span>{language === 'hi' ? 'आवेदन देखें' : 'View Applications'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </CardFooter>
          </Card>

          <Card
            as="article"
            padding="md"
            className="flex flex-col justify-between gap-4 border-border-strong transition-all hover:border-brand-400 hover:shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-surface-subtle text-brand-700">
                  <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="success" size="sm">
                  {language === 'hi' ? 'सत्यापित योजनाएं' : 'Owner Approved'}
                </Badge>
              </div>
              <CardHeader>
                <CardTitle as="h3">
                  {language === 'hi' ? 'स्वास्थ्य योजनाएं' : 'Health Schemes'}
                </CardTitle>
                <CardDescription>
                  {language === 'hi'
                    ? 'सरकारी स्वास्थ्य योजनाएं, पात्रता नियम और वित्तीय सहायता विवरण देखें।'
                    : 'Explore government-approved health schemes, benefits caps, and eligibility criteria.'}
                </CardDescription>
              </CardHeader>
            </div>
            <CardFooter className="border-t border-border-subtle pt-3">
              <Link
                to="/dashboard/schemes"
                className="inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
              >
                <span>{language === 'hi' ? 'योजनाएं खोजें' : 'Explore Schemes'}</span>
                <ArrowRight className="h-4 w-4 text-brand-700" aria-hidden="true" />
              </Link>
            </CardFooter>
          </Card>

          <Card
            as="article"
            padding="md"
            className="flex flex-col justify-between gap-4 border-border-strong transition-all hover:border-brand-400 hover:shadow-sm sm:col-span-2 lg:col-span-1"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-surface-subtle text-brand-700">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="info" size="sm">
                  35,700+
                </Badge>
              </div>
              <CardHeader>
                <CardTitle as="h3">
                  {language === 'hi' ? 'अस्पताल खोजें' : 'Find Hospitals'}
                </CardTitle>
                <CardDescription>
                  {language === 'hi'
                    ? 'पूरे भारत में अपने जिले और पिन कोड के सत्यापित नेटवर्क अस्पताल खोजें।'
                    : 'Locate genuine verified network hospitals nationwide by state, district, or PIN.'}
                </CardDescription>
              </CardHeader>
            </div>
            <CardFooter className="border-t border-border-subtle pt-3">
              <Link
                to="/dashboard/hospitals"
                className="inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
              >
                <span>{language === 'hi' ? 'अस्पताल खोजें' : 'Search Hospitals'}</span>
                <ArrowRight className="h-4 w-4 text-brand-700" aria-hidden="true" />
              </Link>
            </CardFooter>
          </Card>
        </Grid>
      </Section>

      {/* Quick Navigation to Citizen Modules */}
      <Section
        title={overview.quickLinksHeading}
        description={overview.quickLinksDescription}
        spacing="none"
      >
        <Grid cols={1} smCols={2} lgCols={3} gap="md">
          {UPCOMING_MODULE_KEYS.map((moduleKey) => {
            const mod = copy.modules[moduleKey];
            const Icon = MODULE_ICONS[moduleKey];

            return (
              <Card
                key={mod.key}
                as="article"
                padding="md"
                className="flex flex-col justify-between gap-4 border-border-strong transition-colors duration-150 hover:border-brand-400"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <Badge variant="neutral" size="sm">
                      {moduleStatusBadges[moduleKey]}
                    </Badge>
                  </div>
                  <CardHeader>
                    <CardTitle as="h3">{mod.title}</CardTitle>
                    <CardDescription>{mod.shortDescription}</CardDescription>
                  </CardHeader>
                </div>

                <CardFooter className="border-t border-border-subtle pt-3">
                  <Link
                    to={mod.routePath}
                    className="inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
                  >
                    <span>{overview.openPlaceholderLabel}</span>
                    <ArrowRight className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </Grid>
      </Section>

      {/* Next-Step Guidance */}
      <Section
        title={overview.nextStepsHeading}
        description={overview.nextStepsDescription}
        surface="card"
        spacing="md"
      >
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {overview.nextSteps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-lg border border-border-strong bg-surface-subtle p-4"
            >
              <span className="inline-flex h-6 items-center rounded bg-brand-700 px-2 font-mono text-xs font-semibold text-ink-inverse">
                0{index + 1}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-ink-primary">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{step.detail}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Alert variant="warning" title={overview.coverageBoundaryTitle}>
        <span className="inline-flex items-start gap-1.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{overview.coverageBoundaryBody}</span>
        </span>
      </Alert>
    </div>
  );
}
