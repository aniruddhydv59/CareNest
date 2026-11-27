import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  ErrorState,
  Input,
  Section,
  Select,
  Textarea,
} from '@/components';
import { useLanguage } from '@/context';
import {
  AUTH_COPY,
  DEMO_AUTH_DELAY_MS,
  DEMO_ERROR_TRIGGER_MOBILE,
  DEMO_INDIAN_STATES,
  maskIndianMobile,
  type RegistrationValidationErrorKey,
} from '@/features/authentication';
import { useDocumentTitle } from '@/hooks';
import {
  useCitizenDemoStore,
  type CitizenGender,
} from '../data/citizenDemoState';
import { PROFILE_FAMILY_COPY } from '../data/citizenProfileFamilyCopy';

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

const editProfileSchema = z.object({
  fullName: z.string().trim().min(1, 'fullNameRequired').min(2, 'fullNameMin'),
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
  fullAddress: z.string().trim().min(1, 'addressRequired').min(10, 'addressMin'),
});

type EditProfileFormValues = z.infer<typeof editProfileSchema>;

function resolveValidationMessage(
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
 * Module C3 — Edit Profile Page ("/dashboard/profile/edit").
 * Reuses the approved 8 registration fields and Zod validation, updating in-memory demo state only.
 */
export function EditProfilePage() {
  const { language } = useLanguage();
  const copy = PROFILE_FAMILY_COPY[language];
  const editCopy = copy.editProfile;
  const regCopy = AUTH_COPY[language].register;
  const { profile, updateProfile } = useCitizenDemoStore();
  const navigate = useNavigate();

  useDocumentTitle(editCopy.pageTitle);

  const [selectedStateCode, setSelectedStateCode] = useState(profile.stateCode);
  const [pendingValues, setPendingValues] = useState<EditProfileFormValues | null>(null);
  const [demoErrorActive, setDemoErrorActive] = useState(false);
  const isSaving = pendingValues !== null;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      fullName: profile.isFallbackSession ? '' : profile.fullName,
      mobileNumber: profile.isFallbackSession ? '' : profile.mobileNumber,
      email: profile.email,
      dateOfBirth: profile.dateOfBirth,
      gender: profile.gender,
      state: profile.stateCode,
      district: profile.districtCode,
      fullAddress: profile.fullAddress,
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
    if (pendingValues === null) {
      return;
    }
    const timerId = window.setTimeout(() => {
      const submitted = pendingValues;
      setPendingValues(null);

      if (submitted.mobileNumber === DEMO_ERROR_TRIGGER_MOBILE) {
        setDemoErrorActive(true);
        return;
      }

      const matchedState = DEMO_INDIAN_STATES.find((item) => item.code === submitted.state);
      const matchedDistrict = matchedState?.districts.find(
        (item) => item.code === submitted.district,
      );

      updateProfile({
        fullName: submitted.fullName,
        mobileNumber: submitted.mobileNumber,
        maskedMobile: maskIndianMobile(submitted.mobileNumber),
        email: submitted.email,
        dateOfBirth: submitted.dateOfBirth,
        gender: submitted.gender as CitizenGender,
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
        isFallbackSession: false,
      });

      void navigate('/dashboard/profile', { state: { profileUpdated: true } });
    }, DEMO_AUTH_DELAY_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [pendingValues, language, updateProfile, navigate]);

  function onSubmit(values: EditProfileFormValues): void {
    setDemoErrorActive(false);
    setPendingValues(values);
  }

  const stateRegistration = register('state', {
    onChange: (event) => {
      const nextState = String(event.target.value);
      setSelectedStateCode(nextState);
      setValue('district', '', { shouldValidate: false });
    },
  });

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: copy.profile.heading, to: '/dashboard/profile' },
          { label: editCopy.heading },
        ]}
      />

      <Section
        eyebrow={editCopy.eyebrow}
        title={editCopy.heading}
        headingLevel="h1"
        description={editCopy.subtitle}
        surface="card"
        spacing="md"
      >
        <Alert variant="info" title={editCopy.demoNoticeTitle}>
          {editCopy.demoNoticeBody}
        </Alert>
      </Section>

      {demoErrorActive && (
        <ErrorState
          title={editCopy.demoErrorTitle}
          description={editCopy.demoErrorDescription}
          onRetry={() => setDemoErrorActive(false)}
          retryLabel={editCopy.demoErrorRetry}
        />
      )}

      <Card padding="lg" className="border-border-strong border-t-4 border-t-brand-700">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={regCopy.fields.fullNameLabel}
              placeholder={regCopy.fields.fullNamePlaceholder}
              autoComplete="name"
              required
              disabled={isSaving}
              error={resolveValidationMessage(errors.fullName?.message, regCopy.validationErrors)}
              {...register('fullName')}
            />

            <Input
              label={regCopy.fields.mobileLabel}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              required
              disabled={isSaving}
              placeholder={regCopy.fields.mobilePlaceholder}
              hint={regCopy.fields.mobileHint}
              error={resolveValidationMessage(
                errors.mobileNumber?.message,
                regCopy.validationErrors,
              )}
              leftIcon={
                <span className="font-mono text-xs font-semibold text-ink-secondary">+91</span>
              }
              className="pl-12 font-mono tracking-wider tabular-nums"
              {...register('mobileNumber')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={regCopy.fields.emailLabel}
              optionalText={regCopy.fields.emailOptional}
              type="email"
              autoComplete="email"
              disabled={isSaving}
              placeholder={regCopy.fields.emailPlaceholder}
              error={resolveValidationMessage(errors.email?.message, regCopy.validationErrors)}
              {...register('email')}
            />

            <Input
              label={regCopy.fields.dobLabel}
              type="date"
              autoComplete="bday"
              required
              disabled={isSaving}
              error={resolveValidationMessage(
                errors.dateOfBirth?.message,
                regCopy.validationErrors,
              )}
              {...register('dateOfBirth')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label={regCopy.fields.genderLabel}
              placeholder={regCopy.fields.genderPlaceholder}
              required
              disabled={isSaving}
              options={regCopy.genderOptions}
              error={resolveValidationMessage(errors.gender?.message, regCopy.validationErrors)}
              {...register('gender')}
            />

            <Select
              label={regCopy.fields.stateLabel}
              placeholder={regCopy.fields.statePlaceholder}
              required
              disabled={isSaving}
              autoComplete="address-level1"
              options={stateOptions}
              error={resolveValidationMessage(errors.state?.message, regCopy.validationErrors)}
              {...stateRegistration}
            />

            <Select
              label={regCopy.fields.districtLabel}
              placeholder={
                selectedStateCode
                  ? regCopy.fields.districtPlaceholder
                  : regCopy.fields.districtSelectStateFirst
              }
              required
              disabled={isSaving || !selectedStateCode}
              autoComplete="address-level2"
              options={districtOptions}
              error={resolveValidationMessage(errors.district?.message, regCopy.validationErrors)}
              {...register('district')}
            />
          </div>

          <Textarea
            label={regCopy.fields.addressLabel}
            placeholder={regCopy.fields.addressPlaceholder}
            hint={regCopy.fields.addressHint}
            autoComplete="street-address"
            rows={3}
            required
            disabled={isSaving}
            error={resolveValidationMessage(
              errors.fullAddress?.message,
              regCopy.validationErrors,
            )}
            {...register('fullAddress')}
          />

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:items-center">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSaving}
              loadingText={editCopy.savingLabel}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {editCopy.saveButton}
            </Button>
            <Link
              to="/dashboard/profile"
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-border-control bg-surface-card px-5 text-base font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
            >
              {editCopy.cancelButton}
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
