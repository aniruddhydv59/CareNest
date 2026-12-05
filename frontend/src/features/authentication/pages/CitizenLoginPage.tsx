import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Button,
  Card,
  Divider,
  Input,
} from '@/components';
import { useCitizenSession, useLanguage } from '@/context';
import { CITIZEN_SETTINGS_COPY } from '@/features/citizen/data/citizenSettingsCopy';
import { useDocumentTitle } from '@/hooks';
import { requestCitizenOtpWithWidget, savePendingOtpSession } from '@/services/api';
import { AUTH_COPY, type MobileValidationErrorKey } from '../data/authCopy';
import type { AuthOtpNavigationState } from './OtpVerificationPage';

const citizenLoginSchema = z.object({
  mobileNumber: z
    .string()
    .trim()
    .min(1, 'required')
    .regex(/^[0-9]+$/, 'digitsOnly')
    .length(10, 'exactLength')
    .regex(/^[6-9][0-9]{9}$/, 'invalidPrefix'),
});

type CitizenLoginFormValues = z.infer<typeof citizenLoginSchema>;

function resolveValidationMessage(
  errorKey: string | undefined,
  messages: Record<MobileValidationErrorKey, string>,
): string | undefined {
  if (!errorKey) {
    return undefined;
  }
  if (errorKey in messages) {
    return messages[errorKey as MobileValidationErrorKey];
  }
  return errorKey;
}

/**
 * Module B1 — Citizen Login Page ("/auth/login").
 * Dispatches a real SMS OTP via authApi and navigates to OTP verification.
 */
export function CitizenLoginPage() {
  const { language } = useLanguage();
  const { sessionStatus } = useCitizenSession();
  const copy = AUTH_COPY[language].login;
  const feedbackCopy = CITIZEN_SETTINGS_COPY[language].loginFeedback;
  const location = useLocation();
  const navigate = useNavigate();

  const routeSessionReason =
    location.state && typeof location.state === 'object'
      ? (location.state as Record<string, unknown>).sessionReason
      : undefined;

  const sessionReason =
    routeSessionReason === 'logged_out' || routeSessionReason === 'expired'
      ? routeSessionReason
      : sessionStatus === 'logged_out'
        ? 'logged_out'
        : sessionStatus === 'expired'
          ? 'expired'
          : undefined;

  useDocumentTitle(copy.pageTitle);

  const routePrefillMobile =
    location.state &&
    typeof location.state === 'object' &&
    typeof (location.state as Record<string, unknown>).prefillMobile === 'string'
      ? String((location.state as Record<string, unknown>).prefillMobile)
      : '';

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrorMessage, setServerErrorMessage] = useState<string | null>(null);
  const [notRegisteredMobile, setNotRegisteredMobile] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<CitizenLoginFormValues>({
    resolver: zodResolver(citizenLoginSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      mobileNumber: routePrefillMobile,
    },
  });

  // An already-authenticated citizen who lands on /auth/login (e.g. via the public
  // site "Citizen Portal" link) is sent straight back to their portal, not logged out.
  // Explicit logout/expiry navigations still show this page because sessionStatus
  // will not be 'active'. Placed after all hooks to respect React hook ordering.
  if (sessionStatus === 'active' && routeSessionReason === undefined) {
    return <Navigate to={ROUTES.citizen.dashboard} replace />;
  }

  async function onSubmit(values: CitizenLoginFormValues): Promise<void> {
    setServerErrorMessage(null);
    setNotRegisteredMobile(null);
    setIsSubmitting(true);

    try {
      const res = await requestCitizenOtpWithWidget(values.mobileNumber, 'login');

      if (res.success && res.challengeId) {
        const navState: AuthOtpNavigationState = {
          mobileNumber: values.mobileNumber,
          challengeId: res.challengeId,
          msg91ReqId: res.msg91ReqId,
          source: 'login',
        };
        savePendingOtpSession(navState);
        void navigate(ROUTES.auth.otpVerification, { state: navState });
      } else {
        const errMsg = res.error || 'Failed to dispatch verification code';
        if (res.notRegistered || errMsg.toLowerCase().includes('not registered')) {
          setNotRegisteredMobile(values.mobileNumber);
          setServerErrorMessage(
            language === 'hi'
              ? 'इस मोबाइल नंबर से अभी तक कोई पंजीकरण नहीं हुआ है। कृपया पहले पंजीकरण करें।'
              : 'This mobile number is not registered yet. Please register first.',
          );
        } else {
          setServerErrorMessage(errMsg);
        }
      }
    } catch (e) {
      setServerErrorMessage(e instanceof Error ? e.message : 'Network error');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleResetForm(): void {
    setServerErrorMessage(null);
    reset({ mobileNumber: '' });
  }

  const localizedMobileError = resolveValidationMessage(
    errors.mobileNumber?.message,
    copy.validationErrors,
  );

  return (
    <Card padding="lg" className="space-y-6 border-border-strong border-t-4 border-t-brand-700">
      <div className="space-y-2.5">
        <Badge variant="info" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
          {copy.eyebrow}
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
          {copy.heading}
        </h1>
        <p className="text-sm leading-relaxed text-ink-secondary">{copy.subtitle}</p>
      </div>

      {sessionReason === 'logged_out' && (
        <Alert variant="info" role="status" title={feedbackCopy.loggedOutTitle}>
          {feedbackCopy.loggedOutBody}
        </Alert>
      )}

      {sessionReason === 'expired' && (
        <Alert variant="warning" role="status" title={feedbackCopy.expiredTitle}>
          {feedbackCopy.expiredBody}
        </Alert>
      )}

      {serverErrorMessage && (
        <Alert
          variant={notRegisteredMobile ? 'warning' : 'danger'}
          role="alert"
          title={
            notRegisteredMobile
              ? language === 'hi'
                ? 'पंजीकरण आवश्यक है'
                : 'Registration Required'
              : 'Login Error'
          }
        >
          <div className="space-y-3">
            <p>{serverErrorMessage}</p>
            {notRegisteredMobile && (
              <div>
                <Link
                  to={ROUTES.auth.register}
                  state={{ prefillMobile: notRegisteredMobile }}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-ink-inverse hover:bg-brand-800"
                >
                  {language === 'hi' ? 'नया पंजीकरण करें' : 'Register Now'}
                </Link>
              </div>
            )}
          </div>
        </Alert>
      )}

      <div className="space-y-5">
        <div className="rounded-lg border border-border-subtle bg-surface-subtle p-4">
          <h2 className="text-xs font-semibold tracking-wide text-ink-primary uppercase">
            {copy.stepsHeading}
          </h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {copy.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <Input
            label={copy.mobileLabel}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            required
            disabled={isSubmitting}
            placeholder={copy.mobilePlaceholder}
            hint={copy.mobileHint}
            error={localizedMobileError}
            leftIcon={
              <span className="font-mono text-xs font-semibold text-ink-secondary">+91</span>
            }
            className="pl-12 font-mono tracking-wider tabular-nums"
            {...register('mobileNumber')}
          />

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
              loadingText={copy.submittingLabel}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {copy.continueButton}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isSubmitting || !isDirty}
              onClick={handleResetForm}
              className="sm:w-auto sm:shrink-0"
            >
              {copy.clearButton}
            </Button>
          </div>
        </form>
      </div>

      <Divider />

      <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-ink-secondary">
          {copy.newUserPrompt}{' '}
          <Link
            to={ROUTES.auth.register}
            className="inline-flex min-h-11 items-center font-semibold text-brand-700 underline-offset-4 hover:underline"
          >
            {copy.registerLink}
          </Link>
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
          <span className="text-ink-muted">{copy.helpPrompt}</span>
          <Link
            to={ROUTES.public.faqs}
            className="inline-flex min-h-11 items-center font-medium text-brand-700 underline-offset-4 hover:underline"
          >
            {copy.faqsLink}
          </Link>
          <Link
            to={ROUTES.public.contact}
            className="inline-flex min-h-11 items-center font-medium text-brand-700 underline-offset-4 hover:underline"
          >
            {copy.contactLink}
          </Link>
        </div>
      </div>
    </Card>
  );
}
