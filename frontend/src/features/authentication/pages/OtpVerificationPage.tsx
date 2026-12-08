import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ArrowLeft, ArrowRight, Clock, RefreshCw, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Button,
  Card,
  Divider,
  ErrorState,
} from '@/components';
import { useCitizenSession, useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import {
  authApi,
  citizenApi,
  clearPendingOtpSession,
  loadPendingOtpSession,
  requestCitizenOtpWithWidget,
  retryMsg91WidgetOtp,
  savePendingOtpSession,
  verifyMsg91WidgetOtp,
  type RegistrationConsentsInput,
} from '@/services/api';
import { OtpDigitInput } from '../components/OtpDigitInput';
import { AUTH_COPY } from '../data/authCopy';
import {
  OTP_LENGTH,
  type AuthWelcomeNavigationState,
} from '../data/authSimulation';

const OTP_RESEND_COOLDOWN_SECONDS = 30;
const MAX_OTP_ATTEMPTS = 3;

export interface AuthOtpNavigationState {
  readonly mobileNumber?: string;
  readonly challengeId?: string;
  readonly msg91ReqId?: string;
  readonly source?: 'login' | 'register';
  /** Registration payload collected before OTP; persisted to `PUT /citizen/profile` after OTP verification. */
  readonly welcome?: AuthWelcomeNavigationState;
  readonly consents?: RegistrationConsentsInput;
}

function maskIndianMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length < 4) {
    return '+91 ••••••••••';
  }
  return `+91 ••••••${digits.slice(-4)}`;
}

function readOtpNavState(rawState: unknown): AuthOtpNavigationState {
  const stored = loadPendingOtpSession();
  const candidate =
    rawState && typeof rawState === 'object'
      ? (rawState as Record<string, unknown>)
      : undefined;

  const mobileNumber =
    typeof candidate?.mobileNumber === 'string' ? candidate.mobileNumber : stored.mobileNumber;
  const challengeId =
    typeof candidate?.challengeId === 'string' ? candidate.challengeId : stored.challengeId;
  const msg91ReqId =
    typeof candidate?.msg91ReqId === 'string' ? candidate.msg91ReqId : stored.msg91ReqId;
  const source =
    candidate?.source === 'login' || candidate?.source === 'register'
      ? candidate.source
      : stored.source;
  const welcome =
    candidate?.welcome && typeof candidate.welcome === 'object'
      ? (candidate.welcome as AuthWelcomeNavigationState)
      : (stored.welcome as AuthWelcomeNavigationState | undefined);
  const consents =
    candidate?.consents && typeof candidate.consents === 'object'
      ? (candidate.consents as RegistrationConsentsInput)
      : ((stored as AuthOtpNavigationState).consents as RegistrationConsentsInput | undefined);
  return { mobileNumber, source, challengeId, msg91ReqId, welcome, consents };
}

/**
 * Module B3 — OTP Verification Page ("/auth/verify-otp").
 * Verifies the 6-digit SMS OTP via MSG91 + authApi and establishes a real citizen session.
 */
export function OtpVerificationPage() {
  const { language } = useLanguage();
  const { activateSession } = useCitizenSession();
  const copy = AUTH_COPY[language].otp;
  const location = useLocation();
  const navigate = useNavigate();
  const {
    mobileNumber,
    source,
    challengeId: initialChallengeId,
    msg91ReqId: initialMsg91ReqId,
    welcome,
    consents,
  } = readOtpNavState(location.state);
  const [currentChallengeId, setCurrentChallengeId] = useState<string | undefined>(initialChallengeId);
  const [currentMsg91ReqId, setCurrentMsg91ReqId] = useState<string | undefined>(initialMsg91ReqId);

  useDocumentTitle(copy.pageTitle);

  const maskedMobile = mobileNumber ? maskIndianMobile(mobileNumber) : '+91 ••••••••••';
  const changeMobileRoute = source === 'register' ? ROUTES.auth.register : ROUTES.auth.login;

  const [otpValue, setOtpValue] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [statusError, setStatusError] = useState<
    | { readonly kind: 'incomplete' }
    | { readonly kind: 'invalid'; readonly remaining: number }
    | { readonly kind: 'expired' }
    | { readonly kind: 'server'; readonly message: string }
    | null
  >(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [resendCooldown, setResendCooldown] = useState<number>(OTP_RESEND_COOLDOWN_SECONDS);
  const [resendAnnouncement, setResendAnnouncement] = useState(false);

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

  function handleOtpChange(next: string): void {
    setOtpValue(next);
    if (statusError?.kind === 'incomplete' && next.length === OTP_LENGTH) {
      setStatusError(null);
    }
  }

  function recordFailedAttempt(errorMessage?: string): void {
    const nextAttempts = failedAttempts + 1;
    setFailedAttempts(nextAttempts);
    const remaining = Math.max(0, MAX_OTP_ATTEMPTS - nextAttempts);

    if (errorMessage?.toLowerCase().includes('expired')) {
      setStatusError({ kind: 'expired' });
    } else if (remaining <= 0) {
      setIsBlocked(true);
      setStatusError(null);
    } else {
      setStatusError({ kind: 'invalid', remaining });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isVerifying || isBlocked) {
      return;
    }
    setResendAnnouncement(false);

    if (!currentChallengeId) {
      setStatusError({
        kind: 'server',
        message: 'Verification session missing. Please request a new OTP.',
      });
      return;
    }

    if (otpValue.length < OTP_LENGTH) {
      setStatusError({ kind: 'incomplete' });
      return;
    }

    setStatusError(null);
    setIsVerifying(true);

    try {
      let codeToVerify = otpValue;
      const msg91Res = await verifyMsg91WidgetOtp(otpValue, currentMsg91ReqId);
      if (msg91Res.rejected) {
        recordFailedAttempt(msg91Res.error);
        return;
      }
      if (msg91Res.success && msg91Res.token) {
        codeToVerify = msg91Res.token;
      }

      const res = await authApi.verifyCitizenOtp({
        challengeId: currentChallengeId,
        otpCode: codeToVerify,
        ...(consents ? { consents } : {}),
      });

      if (res.success) {
        setStatusError(null);
        setIsBlocked(false);
        clearPendingOtpSession();
        activateSession();
        if (source === 'register') {
          // Persist registration profile after OTP (PUT /citizen/profile); never block navigation on it.
          const w = welcome ?? {};
          await citizenApi
            .updateProfile({
              fullName: w.fullName?.trim() || undefined,
              email: w.email?.trim() || undefined,
              dateOfBirth: w.dateOfBirth?.trim() || undefined,
              gender: w.gender || '',
              stateCode: w.stateCode || undefined,
              stateLabel: w.stateLabel || undefined,
              districtCode: w.districtCode || undefined,
              districtLabel: w.districtLabel || undefined,
              fullAddress: w.fullAddress?.trim() || undefined,
            })
            .catch(() => undefined);
          void navigate('/dashboard/documents/upload?onboarding=1', {
            replace: true,
            state: welcome ?? {},
          });
        } else {
          void navigate(ROUTES.citizen.dashboard, { replace: true });
        }
      } else {
        recordFailedAttempt(res.error);
      }
    } catch (e) {
      setStatusError({
        kind: 'server',
        message: e instanceof Error ? e.message : 'Unable to verify OTP. Please try again.',
      });
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResend(): Promise<void> {
    if (resendCooldown > 0 || isVerifying || isBlocked || !mobileNumber) {
      return;
    }
    setOtpValue('');
    setFailedAttempts(0);
    setStatusError(null);
    setResendAnnouncement(false);

    try {
      let nextChallengeId: string | undefined;
      let nextMsg91ReqId = currentMsg91ReqId;

      if (currentMsg91ReqId) {
        const retryRes = await retryMsg91WidgetOtp(currentMsg91ReqId);
        if (retryRes.success) {
          nextMsg91ReqId = retryRes.reqId || currentMsg91ReqId;
          const backendRes = await authApi.requestCitizenOtp({
            mobileNumber,
            purpose: source || 'login',
            widgetRequestId: nextMsg91ReqId,
          });
          if (backendRes.success && backendRes.data?.challengeId) {
            nextChallengeId = backendRes.data.challengeId;
          } else {
            setStatusError({
              kind: 'server',
              message: backendRes.error || 'Failed to resend verification code.',
            });
            return;
          }
        }
      }

      if (!nextChallengeId) {
        const freshRes = await requestCitizenOtpWithWidget(mobileNumber, source || 'login');
        if (!freshRes.success || !freshRes.challengeId) {
          setStatusError({
            kind: 'server',
            message: freshRes.error || 'Failed to resend verification code.',
          });
          return;
        }
        nextChallengeId = freshRes.challengeId;
        nextMsg91ReqId = freshRes.msg91ReqId;
      }

      setCurrentChallengeId(nextChallengeId);
      setCurrentMsg91ReqId(nextMsg91ReqId);
      savePendingOtpSession({
        mobileNumber,
        challengeId: nextChallengeId,
        msg91ReqId: nextMsg91ReqId,
        source,
        welcome,
      });
      setResendCooldown(OTP_RESEND_COOLDOWN_SECONDS);
      setResendAnnouncement(true);
    } catch (e) {
      setStatusError({
        kind: 'server',
        message: e instanceof Error ? e.message : 'Network error while resending OTP.',
      });
    }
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

      {(!mobileNumber || !currentChallengeId) && (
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

      <div className="space-y-5">
        {isBlocked && (
          <ErrorState
            title={copy.blockedTitle}
            description={copy.blockedDescription}
            details={copy.blockedDetails}
            onRetry={() => void navigate(changeMobileRoute)}
            retryLabel={copy.changeMobileLink}
          />
        )}

        {statusError?.kind === 'expired' && (
          <Alert variant="warning" role="alert" title={copy.expiredTitle}>
            {copy.expiredBody}
          </Alert>
        )}

        {statusError?.kind === 'server' && (
          <Alert variant="danger" role="alert" title="Verification Error">
            {statusError.message}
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
            disabled={isVerifying || isBlocked || !currentChallengeId}
            getDigitAriaLabel={copy.digitAriaLabel}
          />

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isBlocked || !currentChallengeId}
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
            disabled={resendCooldown > 0 || isVerifying || isBlocked || !mobileNumber}
            onClick={handleResend}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            {copy.resendButton}
          </Button>
        </div>
      </div>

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
