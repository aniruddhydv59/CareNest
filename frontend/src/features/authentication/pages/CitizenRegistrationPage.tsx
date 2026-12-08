import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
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
  Select,
  Textarea,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { requestCitizenOtpWithWidget, savePendingOtpSession } from '@/services/api';
import { AUTH_COPY, type RegistrationValidationErrorKey } from '../data/authCopy';
import {
  INDIAN_STATES,
  maskIndianMobile,
  type AuthWelcomeNavigationState,
} from '../data/authSimulation';
import type { AuthOtpNavigationState } from './OtpVerificationPage';

function isFutureDate(dateString: string): boolean {
  const parsed = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return false;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parsed > today;
}

function isBeforeMinYear(dateString: string): boolean {
  const year = Number(dateString.slice(0, 4));
  return Number.isNaN(year) || year < 1900;
}

function isMinorDob(dateString?: string): boolean {
  if (!dateString) return false;
  const dob = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age < 18;
}

const citizenRegistrationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'fullNameRequired')
    .min(2, 'fullNameMin'),
  mobileNumber: z
    .string()
    .trim()
    .min(1, 'mobileRequired')
    .regex(/^[0-9]+$/, 'mobileDigitsOnly')
    .length(10, 'mobileLength')
    .regex(/^[6-9][0-9]{9}$/, 'mobilePrefix'),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      'emailInvalid',
    ),
  dateOfBirth: z
    .string()
    .trim()
    .min(1, 'dobRequired')
    .refine((value) => !isFutureDate(value), 'dobFuture')
    .refine((value) => !isBeforeMinYear(value), 'dobTooOld'),
  gender: z.string().trim().min(1, 'genderRequired'),
  state: z.string().trim().min(1, 'stateRequired'),
  district: z.string().trim().min(1, 'districtRequired'),
  fullAddress: z
    .string()
    .trim()
    .min(1, 'addressRequired')
    .min(10, 'addressMin'),
  termsAccepted: z.boolean().refine((v) => v === true, 'termsRequired'),
  privacyAccepted: z.boolean().refine((v) => v === true, 'privacyRequired'),
  marketingAccepted: z.boolean().optional(),
  parentalConsentAccepted: z.boolean().optional(),
  guardianName: z.string().trim().optional(),
  guardianMobile: z.string().trim().optional(),
});

type CitizenRegistrationFormValues = z.infer<typeof citizenRegistrationSchema>;

function resolveRegistrationError(
  errorKey: string | undefined,
  messages: Record<RegistrationValidationErrorKey, string>,
): string | undefined {
  if (!errorKey) {
    return undefined;
  }
  if (errorKey === 'termsRequired') {
    return 'Please accept the Terms of Service to continue.';
  }
  if (errorKey === 'privacyRequired') {
    return 'Please confirm you have read the Privacy Policy to continue.';
  }
  if (errorKey in messages) {
    return messages[errorKey as RegistrationValidationErrorKey];
  }
  return errorKey;
}

/**
 * Module B4 — Citizen Registration Page ("/auth/register").
 * Collects the 8 approved fields with Zod validation + EN/HI, then sends a 6-digit OTP to the
 * mobile number (MSG91) via `authApi.requestCitizenOtp` purpose=register and routes to OTP verification.
 */
export function CitizenRegistrationPage() {
  const { language } = useLanguage();
  const copy = AUTH_COPY[language].register;
  const location = useLocation();
  const navigate = useNavigate();

  const routePrefillMobile =
    location.state &&
    typeof location.state === 'object' &&
    typeof (location.state as Record<string, unknown>).prefillMobile === 'string'
      ? String((location.state as Record<string, unknown>).prefillMobile)
      : '';

  useDocumentTitle(copy.pageTitle);

  const [selectedStateCode, setSelectedStateCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrorMessage, setServerErrorMessage] = useState<string | null>(null);
  const [alreadyRegisteredMobile, setAlreadyRegisteredMobile] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<CitizenRegistrationFormValues>({
    resolver: zodResolver(citizenRegistrationSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      fullName: '',
      mobileNumber: routePrefillMobile,
      email: '',
      dateOfBirth: '',
      gender: '',
      state: '',
      district: '',
      fullAddress: '',
      termsAccepted: false,
      privacyAccepted: false,
      marketingAccepted: false,
      parentalConsentAccepted: false,
    },
  });

  const stateOptions = useMemo(
    () =>
      INDIAN_STATES.map((item) => ({
        value: item.code,
        label: language === 'hi' ? item.labelHi : item.labelEn,
      })),
    [language],
  );

  const districtOptions = useMemo(() => {
    const matchedState = INDIAN_STATES.find((item) => item.code === selectedStateCode);
    if (!matchedState) {
      return [];
    }
    return matchedState.districts.map((item) => ({
      value: item.code,
      label: language === 'hi' ? item.labelHi : item.labelEn,
    }));
  }, [selectedStateCode, language]);

  function buildWelcomeState(values: CitizenRegistrationFormValues): AuthWelcomeNavigationState {
    const matchedState = INDIAN_STATES.find((item) => item.code === values.state);
    const matchedDistrict = matchedState?.districts.find((item) => item.code === values.district);
    return {
      fullName: values.fullName,
      mobileNumber: values.mobileNumber,
      maskedMobile: maskIndianMobile(values.mobileNumber),
      email: values.email,
      dateOfBirth: values.dateOfBirth,
      gender: values.gender,
      stateCode: values.state,
      stateLabel: matchedState
        ? language === 'hi'
          ? matchedState.labelHi
          : matchedState.labelEn
        : values.state,
      districtCode: values.district,
      districtLabel: matchedDistrict
        ? language === 'hi'
          ? matchedDistrict.labelHi
          : matchedDistrict.labelEn
        : values.district,
      fullAddress: values.fullAddress,
    };
  }

  async function onSubmit(values: CitizenRegistrationFormValues): Promise<void> {
    setServerErrorMessage(null);
    setAlreadyRegisteredMobile(null);
    if (isMinorDob(values.dateOfBirth)) {
      if (!values.guardianName || values.guardianName.trim().length < 2) {
        setServerErrorMessage(
          language === 'hi'
            ? '18 वर्ष से कम आयु के लिए माता-पिता/अभिभावक का नाम आवश्यक है (DPDP धारा 9)।'
            : 'Parent/Legal Guardian full name is required for applicants under 18 (DPDP Section 9).',
        );
        return;
      }
      if (!values.guardianMobile || !/^[6-9]\d{9}$/.test(values.guardianMobile.trim())) {
        setServerErrorMessage(
          language === 'hi'
            ? 'कृपया माता-पिता/अभिभावक का मान्य 10-अंकीय मोबाइल नंबर दर्ज करें।'
            : 'Please enter a valid 10-digit mobile number for the parent/guardian.',
        );
        return;
      }
      if (!values.parentalConsentAccepted) {
        setServerErrorMessage(
          language === 'hi'
            ? '18 वर्ष से कम आयु के पंजीकरण के लिए माता-पिता/अभिभावक की सहमति आवश्यक है।'
            : 'Verifiable parental/guardian consent is required for applicants under 18.',
        );
        return;
      }
    }
    setIsSubmitting(true);
    try {
      const res = await requestCitizenOtpWithWidget(values.mobileNumber, 'register');

      if (res.success && res.challengeId) {
        const navState: AuthOtpNavigationState = {
          mobileNumber: values.mobileNumber,
          challengeId: res.challengeId,
          msg91ReqId: res.msg91ReqId,
          source: 'register',
          welcome: buildWelcomeState(values),
          consents: {
            termsAccepted: values.termsAccepted,
            privacyAccepted: values.privacyAccepted,
            marketingAccepted: Boolean(values.marketingAccepted),
            policyVersion: '2026-12-08',
            ...(isMinorDob(values.dateOfBirth)
              ? {
                  parentalConsentAccepted: Boolean(values.parentalConsentAccepted),
                  guardianName: values.guardianName?.trim(),
                  guardianMobile: values.guardianMobile?.trim(),
                }
              : {}),
          },
        };
        savePendingOtpSession(navState);
        void navigate(ROUTES.auth.otpVerification, { state: navState });
      } else {
        const errMsg = res.error || 'Failed to dispatch verification code';
        if (res.alreadyRegistered || errMsg.toLowerCase().includes('already registered')) {
          setAlreadyRegisteredMobile(values.mobileNumber);
          setServerErrorMessage(
            language === 'hi'
              ? 'इस मोबाइल नंबर से पहले ही पंजीकरण हो चुका है। कृपया लॉगिन करें।'
              : 'This mobile number is already registered. Please log in instead.',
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

  function handleClearForm(): void {
    setServerErrorMessage(null);
    setAlreadyRegisteredMobile(null);
    setSelectedStateCode('');
    reset();
  }

  const stateRegistration = register('state', {
    onChange: (event) => {
      const nextState = String(event.target.value);
      setSelectedStateCode(nextState);
      setValue('district', '', { shouldValidate: false });
    },
  });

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

      <Alert variant="info" title={copy.alertTitle}>{copy.alertBody}</Alert>

      {serverErrorMessage && (
        <Alert
          variant={alreadyRegisteredMobile ? 'warning' : 'danger'}
          role="alert"
          title={
            alreadyRegisteredMobile
              ? language === 'hi'
                ? 'मोबाइल नंबर पहले से पंजीकृत है'
                : 'Account Already Registered'
              : copy.errorTitle
          }
        >
          <div className="space-y-3">
            <p>{serverErrorMessage || copy.errorDescription}</p>
            {alreadyRegisteredMobile && (
              <div>
                <Link
                  to={ROUTES.auth.login}
                  state={{ prefillMobile: alreadyRegisteredMobile }}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-ink-inverse hover:bg-brand-800"
                >
                  {language === 'hi' ? 'नागरिक लॉगिन पर जाएं' : 'Go to Citizen Login'}
                </Link>
              </div>
            )}
          </div>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={copy.fields.fullNameLabel}
            placeholder={copy.fields.fullNamePlaceholder}
            autoComplete="name"
            required
            disabled={isSubmitting}
            error={resolveRegistrationError(errors.fullName?.message, copy.validationErrors)}
            {...register('fullName')}
          />

          <Input
            label={copy.fields.mobileLabel}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            required
            disabled={isSubmitting}
            placeholder={copy.fields.mobilePlaceholder}
            hint={copy.fields.mobileHint}
            error={resolveRegistrationError(errors.mobileNumber?.message, copy.validationErrors)}
            leftIcon={
              <span className="font-mono text-xs font-semibold text-ink-secondary">+91</span>
            }
            className="pl-12 font-mono tracking-wider tabular-nums"
            {...register('mobileNumber')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={copy.fields.emailLabel}
            optionalText={copy.fields.emailOptional}
            type="email"
            autoComplete="email"
            disabled={isSubmitting}
            placeholder={copy.fields.emailPlaceholder}
            error={resolveRegistrationError(errors.email?.message, copy.validationErrors)}
            {...register('email')}
          />

          <Input
            label={copy.fields.dobLabel}
            type="date"
            autoComplete="bday"
            required
            disabled={isSubmitting}
            error={resolveRegistrationError(errors.dateOfBirth?.message, copy.validationErrors)}
            {...register('dateOfBirth')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label={copy.fields.genderLabel}
            placeholder={copy.fields.genderPlaceholder}
            required
            disabled={isSubmitting}
            options={copy.genderOptions}
            error={resolveRegistrationError(errors.gender?.message, copy.validationErrors)}
            {...register('gender')}
          />

          <Select
            label={copy.fields.stateLabel}
            placeholder={copy.fields.statePlaceholder}
            required
            disabled={isSubmitting}
            autoComplete="address-level1"
            options={stateOptions}
            error={resolveRegistrationError(errors.state?.message, copy.validationErrors)}
            {...stateRegistration}
          />

          <Select
            label={copy.fields.districtLabel}
            placeholder={
              selectedStateCode
                ? copy.fields.districtPlaceholder
                : copy.fields.districtSelectStateFirst
            }
            required
            disabled={isSubmitting || !selectedStateCode}
            autoComplete="address-level2"
            options={districtOptions}
            error={resolveRegistrationError(errors.district?.message, copy.validationErrors)}
            {...register('district')}
          />
        </div>

        <Textarea
          label={copy.fields.addressLabel}
          placeholder={copy.fields.addressPlaceholder}
          hint={copy.fields.addressHint}
          autoComplete="street-address"
          rows={3}
          required
          disabled={isSubmitting}
          error={resolveRegistrationError(errors.fullAddress?.message, copy.validationErrors)}
          {...register('fullAddress')}
        />

        {/* DPDP-Compliant Separate Unticked Consent Checkboxes */}
        <fieldset className="space-y-3 rounded-lg border border-border-default bg-surface-subtle p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
            {language === 'hi' ? 'सहमति एवं नीतियाँ' : 'Consents & Policies'}
          </legend>

          <label className="flex items-start gap-2.5 text-sm text-ink-primary">
            <input
              type="checkbox"
              disabled={isSubmitting}
              className="mt-1 h-4 w-4 rounded border-border-control text-brand-700 focus:ring-brand-700"
              {...register('termsAccepted')}
            />
            <span>
              {language === 'hi' ? 'मैं ' : 'I agree to the '}
              <Link
                to={ROUTES.legal.termsAndConditions}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800"
              >
                {language === 'hi' ? 'सेवा की शर्तें' : 'Terms of Service'}
              </Link>
              {language === 'hi' ? ' स्वीकार करता/करती हूँ (अनिवार्य)।' : ' (Required).'}
            </span>
          </label>
          {errors.termsAccepted && (
            <p className="text-xs text-status-danger-text" role="alert">
              {language === 'hi'
                ? 'कृपया जारी रखने के लिए सेवा की शर्तें स्वीकार करें।'
                : 'Please accept the Terms of Service to continue.'}
            </p>
          )}

          <label className="flex items-start gap-2.5 text-sm text-ink-primary">
            <input
              type="checkbox"
              disabled={isSubmitting}
              className="mt-1 h-4 w-4 rounded border-border-control text-brand-700 focus:ring-brand-700"
              {...register('privacyAccepted')}
            />
            <span>
              {language === 'hi' ? 'मैंने ' : 'I have read the '}
              <Link
                to="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800"
              >
                {language === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
              </Link>
              {language === 'hi' ? ' पढ़ ली है (अनिवार्य)।' : ' (Required).'}
            </span>
          </label>
          {errors.privacyAccepted && (
            <p className="text-xs text-status-danger-text" role="alert">
              {language === 'hi'
                ? 'कृपया जारी रखने के लिए गोपनीयता नीति की पुष्टि करें।'
                : 'Please confirm you have read the Privacy Policy to continue.'}
            </p>
          )}

          <label className="flex items-start gap-2.5 text-sm text-ink-secondary">
            <input
              type="checkbox"
              disabled={isSubmitting}
              className="mt-1 h-4 w-4 rounded border-border-control text-brand-700 focus:ring-brand-700"
              {...register('marketingAccepted')}
            />
            <span>
              {language === 'hi'
                ? 'योजना अपडेट और सहायता सूचनाएँ प्राप्त करें (वैकल्पिक — इसके बिना भी पंजीकरण हो सकता है)।'
                : 'Receive scheme updates & informational alerts (Optional — signup works without this).'}
            </span>
          </label>

          {isMinorDob(watch('dateOfBirth')) && (
            <div className="space-y-3 rounded-lg border border-status-warning-border bg-surface-card p-3.5">
              <p className="text-xs font-semibold text-ink-primary">
                {language === 'hi'
                  ? 'अवयस्क आवेदक (<18 वर्ष) — माता-पिता / अभिभावक की सहमति (DPDP धारा 9)'
                  : 'Under-18 Applicant — Verifiable Parental / Guardian Consent (DPDP Section 9)'}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label={language === 'hi' ? 'अभिभावक का पूरा नाम' : 'Parent / Guardian Full Name'}
                  placeholder="Full Name"
                  required
                  disabled={isSubmitting}
                  {...register('guardianName')}
                />
                <Input
                  label={language === 'hi' ? 'अभिभावक मोबाइल नंबर' : 'Parent / Guardian Mobile'}
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9876543210"
                  required
                  disabled={isSubmitting}
                  {...register('guardianMobile')}
                />
              </div>
              <label className="flex items-start gap-2.5 text-sm text-ink-primary">
                <input
                  type="checkbox"
                  disabled={isSubmitting}
                  className="mt-1 h-4 w-4 rounded border-border-control text-brand-700 focus:ring-brand-700"
                  {...register('parentalConsentAccepted')}
                />
                <span>
                  {language === 'hi'
                    ? 'मैं माता-पिता / कानूनी अभिभावक के रूप में इस नाबालिग के डेटा प्रसंस्करण के लिए सत्यापित सहमति देता/देती हूँ (अनिवार्य)।'
                    : 'As parent / legal guardian, I provide verifiable consent to process this minor’s data (Required).'}
                </span>
              </label>
            </div>
          )}
        </fieldset>

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            loadingText={copy.submittingLabel}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            {copy.submitButton}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isSubmitting || !isDirty}
            onClick={handleClearForm}
            className="sm:w-auto sm:shrink-0"
          >
            {copy.clearButton}
          </Button>
        </div>
      </form>

      <Divider />

      <p className="text-sm text-ink-secondary">
        {copy.existingUserPrompt}{' '}
        <Link
          to={ROUTES.auth.login}
          className="inline-flex min-h-11 items-center font-semibold text-brand-700 underline-offset-4 hover:underline"
        >
          {copy.loginLink}
        </Link>
      </p>
    </Card>
  );
}
