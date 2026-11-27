import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowLeft, ArrowRight, Clock, RefreshCw, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Button,
  Card,
  Divider,
  ErrorState,
  SuccessState,
} from '@/components';
import { useCitizenSession, useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { OtpDigitInput } from '../components/OtpDigitInput';
import { AUTH_COPY } from '../data/authCopy';
import {
  DEMO_AUTH_DELAY_MS,
  OTP_LENGTH,
  OTP_RESEND_COOLDOWN_SECONDS,
  evaluateSimulatedOtp,
  maskIndianMobile,
  type AuthOtpNavigationState,
} from '../data/authSimulation';

function readOtpNavState(rawState: unknown): AuthOtpNavigationState {
  if (!rawState || typeof rawState !== 'object') {
    return {};
  }
  const candidate = rawState as Record<string, unknown>;
  const mobileNumber =
    typeof candidate.mobileNumber === 'string' ? candidate.mobileNumber : undefined;
  const source =
    candidate.source === 'login' || candidate.source === 'register'
      ? candidate.source
      : undefined;
  return { mobileNumber, source };
}

/**
 * Module B3 — Simulated OTP Verification UI ("/auth/verify-otp").
 * Demonstrates 6-digit accessible OTP input, countdown resend, invalid/expired/blocked states.
 */
export function OtpVerificationPage() {
  const { language } = useLanguage();
  const { activateDemoSession } = useCitizenSession();
  const copy = AUTH_COPY[language].otp;
  const location = useLocation();
  const { mobileNumber, source } = readOtpNavState(location.state);

  useDocumentTitle(copy.pageTitle);

  const maskedMobile = mobileNumber ? maskIndianMobile(mobileNumber) : '+91 ••••••3210';
  const changeMobileRoute = source === 'register' ? ROUTES.auth.register : ROUTES.auth.login;

  const [otpValue, setOtpValue] = useState('');
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [statusError, setStatusError] = useState<
    | { readonly kind: 'incomplete' }
    | { readonly kind: 'invalid'; readonly remaining: number }
    | { readonly kind: 'expired' }
    | null
  >(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isVerifiedDemo, setIsVerifiedDemo] = useState(false);
  const [resendCooldown, setResendCooldown] = useState<number>(OTP_RESEND_COOLDOWN_SECONDS);
  const [resendAnnouncement, setResendAnnouncement] = useState(false);

  const isVerifying = pendingCode !== null;

  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }
    const intervalId = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [resendCooldown]);

  useEffect(() => {
    if (pendingCode === null) {
      return;
    }
    const timerId = window.setTimeout(() => {
      const code = pendingCode;
      setPendingCode(null);
      const outcome = evaluateSimulatedOtp(code, failedAttempts);

      if (outcome.status === 'valid') {
        setStatusError(null);
        setIsBlocked(false);
        activateDemoSession();
        setIsVerifiedDemo(true);
        return;
      }

      if (outcome.status === 'expired') {
        setStatusError({ kind: 'expired' });
        return;
      }

      if (outcome.status === 'blocked') {
        setFailedAttempts((prev) => prev + 1);
        setStatusError(null);
        setIsBlocked(true);
        return;
      }

      setFailedAttempts((prev) => prev + 1);
      setStatusError({ kind: 'invalid', remaining: outcome.attemptsRemaining });
    }, DEMO_AUTH_DELAY_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [pendingCode, failedAttempts, activateDemoSession]);

  function handleOtpChange(next: string): void {
    setOtpValue(next);
    if (statusError?.kind === 'incomplete' && next.length === OTP_LENGTH) {
      setStatusError(null);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (isVerifying || isBlocked) {
      return;
    }
    setResendAnnouncement(false);
    if (otpValue.length < OTP_LENGTH) {
      setStatusError({ kind: 'incomplete' });
      return;
    }
    setStatusError(null);
    setPendingCode(otpValue);
  }

  function handleResend(): void {
    if (resendCooldown > 0 || isVerifying || isBlocked) {
      return;
    }
    setOtpValue('');
    setStatusError(null);
    setResendCooldown(OTP_RESEND_COOLDOWN_SECONDS);
    setResendAnnouncement(true);
  }

  function handleResetDemoSession(): void {
    setOtpValue('');
    setPendingCode(null);
    setFailedAttempts(0);
    setStatusError(null);
    setIsBlocked(false);
    setIsVerifiedDemo(false);
    setResendCooldown(OTP_RESEND_COOLDOWN_SECONDS);
    setResendAnnouncement(false);
  }

  const inlineFieldError =
    statusError?.kind === 'incomplete'
      ? copy.incompleteError
      : statusError?.kind === 'invalid'
        ? copy.invalidError(statusError.remaining)
        : undefined;

  return (
    <Card padding="lg" className="space-y-6 border-border-strong border-t-4 border-t-brand-700">
      <div className="space-y-2.5">
        <Badge variant="info" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
          {copy.eyebrow}
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
          {copy.heading}
        </h1>
        <p className="text-sm leading-relaxed text-ink-secondary">
          {copy.subtitlePrefix}{' '}
          <span className="font-mono font-semibold text-ink-primary tabular-nums">
            {maskedMobile}
          </span>
          .{' '}
          <Link
            to={changeMobileRoute}
            className="inline-flex min-h-11 items-center font-medium text-brand-700 underline-offset-4 hover:underline"
          >
            {copy.changeMobileLink}
          </Link>
        </p>
      </div>

      <Alert variant="info" title={copy.demoAlertTitle}>
        {copy.demoAlertBody}
      </Alert>

      {!mobileNumber && (
        <Alert variant="warning">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{copy.missingMobileNotice}</span>
            <Link
              to={ROUTES.auth.login}
              className="inline-flex min-h-11 shrink-0 items-center font-semibold text-brand-800 underline underline-offset-4 hover:text-brand-900"
            >
              {copy.enterMobileButton}
            </Link>
          </div>
        </Alert>
      )}

      {isVerifiedDemo ? (
        <SuccessState
          title={copy.successTitle}
          description={`${copy.successDescriptionPrefix} ${maskedMobile}`}
          notice={copy.successNotice}
          action={
            <Link
              to={ROUTES.auth.register}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
            >
              <span>{copy.continueToRegisterButton}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
          secondaryAction={
            <Link
              to={ROUTES.auth.login}
              className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
            >
              {copy.backToLoginButton}
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {isBlocked && (
            <ErrorState
              title={copy.blockedTitle}
              description={copy.blockedDescription}
              details={copy.blockedDetails}
              onRetry={handleResetDemoSession}
              retryLabel={copy.blockedResetButton}
            />
          )}

          {statusError?.kind === 'expired' && (
            <Alert variant="warning" role="alert" title={copy.expiredTitle}>
              {copy.expiredBody}
            </Alert>
          )}

          {resendAnnouncement && (
            <Alert variant="success" role="status">
              {copy.resendConfirmed}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <OtpDigitInput
              id="citizen-otp-input"
              value={otpValue}
              onChange={handleOtpChange}
              label={copy.otpLabel}
              hint={copy.otpHint}
              error={inlineFieldError}
              disabled={isVerifying || isBlocked}
              getDigitAriaLabel={copy.digitAriaLabel}
            />

            <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5 text-xs leading-relaxed text-ink-secondary">
              <p className="font-semibold text-ink-primary">{copy.demoScenariosTitle}</p>
              <p className="mt-1">{copy.demoScenariosBody}</p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={isBlocked}
                isLoading={isVerifying}
                loadingText={copy.verifyingLabel}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                {copy.verifyButton}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isVerifying || isBlocked || otpValue.length === 0}
                onClick={() => {
                  setOtpValue('');
                  setStatusError(null);
                }}
                className="sm:w-auto sm:shrink-0"
              >
                {copy.clearButton}
              </Button>
            </div>
          </form>

          <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-subtle px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <Clock className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <span aria-live="polite" className="tabular-nums">
                {resendCooldown > 0
                  ? copy.resendCountdown(resendCooldown)
                  : copy.resendButton}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={resendCooldown > 0 || isVerifying || isBlocked}
              onClick={handleResend}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              {copy.resendButton}
            </Button>
          </div>
        </div>
      )}

      <Divider />

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link
          to={changeMobileRoute}
          className="inline-flex min-h-11 items-center gap-1.5 font-medium text-brand-700 underline-offset-4 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.changeMobileLink}</span>
        </Link>
        <Link
          to={ROUTES.auth.register}
          className="inline-flex min-h-11 items-center font-medium text-ink-secondary underline-offset-4 hover:text-brand-700 hover:underline"
        >
          {copy.continueToRegisterButton}
        </Link>
      </div>
    </Card>
  );
}
