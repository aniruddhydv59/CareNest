import { Link, useLocation } from 'react-router';
import { ArrowRight, Home, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import { Alert, Badge, Card, Divider, SuccessState } from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { AUTH_COPY } from '../data/authCopy';
import type { AuthWelcomeNavigationState } from '../data/authSimulation';

function readWelcomeState(rawState: unknown): AuthWelcomeNavigationState {
  if (!rawState || typeof rawState !== 'object') {
    return {};
  }
  const candidate = rawState as Record<string, unknown>;
  return {
    fullName: typeof candidate.fullName === 'string' ? candidate.fullName : undefined,
    mobileNumber: typeof candidate.mobileNumber === 'string' ? candidate.mobileNumber : undefined,
    maskedMobile: typeof candidate.maskedMobile === 'string' ? candidate.maskedMobile : undefined,
    email: typeof candidate.email === 'string' ? candidate.email : undefined,
    dateOfBirth: typeof candidate.dateOfBirth === 'string' ? candidate.dateOfBirth : undefined,
    gender: typeof candidate.gender === 'string' ? candidate.gender : undefined,
    stateCode: typeof candidate.stateCode === 'string' ? candidate.stateCode : undefined,
    stateLabel: typeof candidate.stateLabel === 'string' ? candidate.stateLabel : undefined,
    districtCode: typeof candidate.districtCode === 'string' ? candidate.districtCode : undefined,
    districtLabel:
      typeof candidate.districtLabel === 'string' ? candidate.districtLabel : undefined,
    fullAddress: typeof candidate.fullAddress === 'string' ? candidate.fullAddress : undefined,
  };
}

/**
 * Module B6 — Registration Success / Welcome Page ("/auth/welcome").
 * Clearly identifies frontend demonstration mode and displays submitted in-memory user name.
 */
export function RegistrationWelcomePage() {
  const { language } = useLanguage();
  const copy = AUTH_COPY[language].welcome;
  const location = useLocation();
  const welcomeState = readWelcomeState(location.state);
  const { fullName, maskedMobile, stateLabel, districtLabel } = welcomeState;

  useDocumentTitle(copy.pageTitle);

  const hasSubmittedData = Boolean(fullName);
  const heading = fullName ? copy.headingWithName(fullName) : copy.headingFallback;
  const locationSummary =
    districtLabel && stateLabel ? `${districtLabel}, ${stateLabel}` : stateLabel ?? '—';

  return (
    <Card padding="lg" className="space-y-6 border-border-strong border-t-4 border-t-brand-700">
      <div className="space-y-2.5">
        <Badge variant="success" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
          {copy.eyebrow}
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
          {heading}
        </h1>
      </div>

      {!hasSubmittedData && (
        <Alert variant="info">{copy.directVisitNote}</Alert>
      )}

      <SuccessState
        title={heading}
        description={copy.subtitle}
        notice={copy.notice}
      />

      <div className="rounded-xl border border-border-subtle bg-surface-subtle p-4 sm:p-5">
        <h2 className="text-xs font-semibold tracking-wide text-ink-primary uppercase">
          {copy.summaryHeading}
        </h2>
        <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-ink-muted">{copy.nameLabel}</dt>
            <dd className="mt-0.5 font-semibold text-ink-primary">{fullName ?? 'Citizen'}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">{copy.mobileLabel}</dt>
            <dd className="mt-0.5 font-mono font-medium text-ink-primary tabular-nums">
              {maskedMobile ?? '+91 ••••••3210'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">{copy.locationLabel}</dt>
            <dd className="mt-0.5 font-medium text-ink-primary">{locationSummary}</dd>
          </div>
        </dl>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-ink-primary">{copy.nextStepsHeading}</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-secondary">
          {copy.nextSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </div>

      <Divider />

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/dashboard/documents/upload?onboarding=1"
          state={hasSubmittedData ? welcomeState : undefined}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-700 px-5 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
        >
          <span>{copy.continueToDashboardButton}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to={ROUTES.auth.otpVerification}
          state={{ source: 'register' }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
        >
          <span>{copy.previewOtpButton}</span>
        </Link>
        <Link
          to={ROUTES.auth.login}
          className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
        >
          {copy.backToLoginButton}
        </Link>
        <Link
          to={ROUTES.public.home}
          className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-medium text-brand-700 underline-offset-4 hover:underline"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backToHomeLink}</span>
        </Link>
      </div>
    </Card>
  );
}
