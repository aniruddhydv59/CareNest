import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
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
  ErrorState,
  Input,
  Select,
  Textarea,
} from '@/components';
import { useCitizenSession, useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { AUTH_COPY, type RegistrationValidationErrorKey } from '../data/authCopy';
import {
  DEMO_AUTH_DELAY_MS,
  DEMO_ERROR_TRIGGER_MOBILE,
  DEMO_INDIAN_STATES,
  maskIndianMobile,
  type AuthWelcomeNavigationState,
} from '../data/authSimulation';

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
});

type CitizenRegistrationFormValues = z.infer<typeof citizenRegistrationSchema>;

function resolveRegistrationError(
  errorKey: string | undefined,
  messages: Record<RegistrationValidationErrorKey, string>,
): string | undefined {
  if (!errorKey) {
    return undefined;
  }
  if (errorKey in messages) {
    return messages[errorKey as RegistrationValidationErrorKey];
  }
  return errorKey;
}

/**
 * Module B4 — Citizen Registration Page ("/auth/register").
 * Implements the 8 approved registration fields with client-side Zod validation and EN/HI support.
 */
export function CitizenRegistrationPage() {
  const { language } = useLanguage();
  const { activateDemoSession } = useCitizenSession();
  const copy = AUTH_COPY[language].register;
  const navigate = useNavigate();

  useDocumentTitle(copy.pageTitle);

  const [selectedStateCode, setSelectedStateCode] = useState('');
  const [pendingSubmission, setPendingSubmission] = useState<CitizenRegistrationFormValues | null>(
    null,
  );
  const [demoErrorActive, setDemoErrorActive] = useState(false);

  const isSubmittingDemo = pendingSubmission !== null;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<CitizenRegistrationFormValues>({
    resolver: zodResolver(citizenRegistrationSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      fullName: '',
      mobileNumber: '',
      email: '',
      dateOfBirth: '',
      gender: '',
      state: '',
      district: '',
      fullAddress: '',
    },
  });

  const stateOptions = useMemo(
    () =>
      DEMO_INDIAN_STATES.map((item) => ({
        value: item.code,
        label: language === 'hi' ? item.labelHi : item.labelEn,
      })),
    [language],
  );

  const districtOptions = useMemo(() => {
    const matchedState = DEMO_INDIAN_STATES.find((item) => item.code === selectedStateCode);
    if (!matchedState) {
      return [];
    }
    return matchedState.districts.map((item) => ({
      value: item.code,
      label: language === 'hi' ? item.labelHi : item.labelEn,
    }));
  }, [selectedStateCode, language]);

  useEffect(() => {
    if (pendingSubmission === null) {
      return;
    }
    const timerId = window.setTimeout(() => {
      const submitted = pendingSubmission;
      setPendingSubmission(null);

      if (submitted.mobileNumber === DEMO_ERROR_TRIGGER_MOBILE) {
        setDemoErrorActive(true);
        return;
      }

      const matchedState = DEMO_INDIAN_STATES.find((item) => item.code === submitted.state);
      const matchedDistrict = matchedState?.districts.find(
        (item) => item.code === submitted.district,
      );

      const welcomeState: AuthWelcomeNavigationState = {
        fullName: submitted.fullName,
        mobileNumber: submitted.mobileNumber,
        maskedMobile: maskIndianMobile(submitted.mobileNumber),
        email: submitted.email,
        dateOfBirth: submitted.dateOfBirth,
        gender: submitted.gender,
        stateCode: submitted.state,
        stateLabel: matchedState
          ? language === 'hi'
            ? matchedState.labelHi
            : matchedState.labelEn
          : submitted.state,
        districtCode: submitted.district,
        districtLabel: matchedDistrict
          ? language === 'hi'
            ? matchedDistrict.labelHi
            : matchedDistrict.labelEn
          : submitted.district,
        fullAddress: submitted.fullAddress,
      };

      activateDemoSession();
      void navigate(ROUTES.auth.welcome, { state: welcomeState });
    }, DEMO_AUTH_DELAY_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [pendingSubmission, language, navigate, activateDemoSession]);

  function onSubmit(values: CitizenRegistrationFormValues): void {
    setDemoErrorActive(false);
    setPendingSubmission(values);
  }

  function handleClearForm(): void {
    setDemoErrorActive(false);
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

      <Alert variant="info" title={copy.demoAlertTitle}>
        {copy.demoAlertBody}
      </Alert>

      {demoErrorActive && (
        <ErrorState
          title={copy.demoErrorTitle}
          description={copy.demoErrorDescription}
          onRetry={() => setDemoErrorActive(false)}
          retryLabel={copy.demoErrorRetry}
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={copy.fields.fullNameLabel}
            placeholder={copy.fields.fullNamePlaceholder}
            autoComplete="name"
            required
            disabled={isSubmittingDemo}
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
            disabled={isSubmittingDemo}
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
            disabled={isSubmittingDemo}
            placeholder={copy.fields.emailPlaceholder}
            error={resolveRegistrationError(errors.email?.message, copy.validationErrors)}
            {...register('email')}
          />

          <Input
            label={copy.fields.dobLabel}
            type="date"
            autoComplete="bday"
            required
            disabled={isSubmittingDemo}
            error={resolveRegistrationError(errors.dateOfBirth?.message, copy.validationErrors)}
            {...register('dateOfBirth')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label={copy.fields.genderLabel}
            placeholder={copy.fields.genderPlaceholder}
            required
            disabled={isSubmittingDemo}
            options={copy.genderOptions}
            error={resolveRegistrationError(errors.gender?.message, copy.validationErrors)}
            {...register('gender')}
          />

          <Select
            label={copy.fields.stateLabel}
            placeholder={copy.fields.statePlaceholder}
            required
            disabled={isSubmittingDemo}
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
            disabled={isSubmittingDemo || !selectedStateCode}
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
          disabled={isSubmittingDemo}
          error={resolveRegistrationError(errors.fullAddress?.message, copy.validationErrors)}
          {...register('fullAddress')}
        />

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmittingDemo}
            loadingText={copy.submittingLabel}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            {copy.submitButton}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isSubmittingDemo || !isDirty}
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
