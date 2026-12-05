import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Save } from 'lucide-react';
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
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import {
  useCitizenDemoStore,
  type CitizenGender,
  type FamilyMemberRelationship,
} from '../data/citizenDemoState';
import {
  PROFILE_FAMILY_COPY,
  type FamilyValidationErrorKey,
} from '../data/citizenProfileFamilyCopy';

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

const VALID_RELATIONSHIPS: readonly string[] = ['spouse', 'child', 'parent', 'sibling'];
const VALID_GENDERS: readonly string[] = ['female', 'male', 'other', 'prefer_not_to_say'];

const familyMemberSchema = z.object({
  fullName: z.string().trim().min(1, 'fullNameRequired').min(2, 'fullNameMin'),
  relationship: z
    .string()
    .trim()
    .refine((value) => VALID_RELATIONSHIPS.includes(value), 'relationshipRequired'),
  dateOfBirth: z
    .string()
    .trim()
    .min(1, 'dobRequired')
    .refine((value) => !isFutureDate(value), 'dobFuture')
    .refine((value) => !isBeforeMinYear(value), 'dobTooOld'),
  gender: z
    .string()
    .trim()
    .refine((value) => VALID_GENDERS.includes(value), 'genderRequired'),
  mobileNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^[6-9][0-9]{9}$/.test(value),
      'mobileInvalid',
    ),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      'emailInvalid',
    ),
});

type FamilyMemberFormValues = z.infer<typeof familyMemberSchema>;

function resolveError(
  errorKey: string | undefined,
  messages: Record<FamilyValidationErrorKey, string>,
): string | undefined {
  if (!errorKey) {
    return undefined;
  }
  if (errorKey in messages) {
    return messages[errorKey as FamilyValidationErrorKey];
  }
  return errorKey;
}

export interface FamilyMemberFormPageProps {
  readonly mode: 'add' | 'edit';
}

/**
 * Shared Add/Edit Family Member Form ("/dashboard/family/add" and "/dashboard/family/:memberId/edit").
 * Strictly permits Spouse, Child, Parent, or Sibling (never duplicate Self) and allows multiple members.
 */
export function FamilyMemberFormPage({ mode }: FamilyMemberFormPageProps) {
  const { memberId = '' } = useParams();
  const { language } = useLanguage();
  const copy = PROFILE_FAMILY_COPY[language];
  const formCopy = copy.familyForm;
  const { getFamilyMemberById, addFamilyMember, updateFamilyMember } = useCitizenDemoStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isOnboarding = searchParams.get('onboarding') === '1';

  const existingMember = mode === 'edit' ? getFamilyMemberById(memberId) : undefined;
  const isEditMissing = mode === 'edit' && !existingMember;

  useDocumentTitle(mode === 'edit' ? formCopy.editPageTitle : formCopy.addPageTitle);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FamilyMemberFormValues>({
    resolver: zodResolver(familyMemberSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      fullName: existingMember?.fullName ?? '',
      relationship: existingMember?.relationship ?? '',
      dateOfBirth: existingMember?.dateOfBirth ?? '',
      gender: existingMember?.gender ?? '',
      mobileNumber: existingMember?.mobileNumber ?? '',
      email: existingMember?.email ?? '',
    },
  });

  const relationshipOptions = useMemo(
    () => [
      { value: 'spouse', label: copy.common.relationshipLabels.spouse },
      { value: 'child', label: copy.common.relationshipLabels.child },
      { value: 'parent', label: copy.common.relationshipLabels.parent },
      { value: 'sibling', label: copy.common.relationshipLabels.sibling },
    ],
    [copy.common.relationshipLabels],
  );

  const genderOptions = useMemo(
    () => [
      { value: 'female', label: copy.common.genderLabels.female },
      { value: 'male', label: copy.common.genderLabels.male },
      { value: 'other', label: copy.common.genderLabels.other },
      { value: 'prefer_not_to_say', label: copy.common.genderLabels.prefer_not_to_say },
    ],
    [copy.common.genderLabels],
  );

  async function handleSaveMember(submitted: FamilyMemberFormValues): Promise<void> {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);

    const payload = {
      fullName: submitted.fullName,
      relationship: submitted.relationship as FamilyMemberRelationship,
      dateOfBirth: submitted.dateOfBirth,
      gender: submitted.gender as Exclude<CitizenGender, ''>,
      mobileNumber: submitted.mobileNumber,
      email: submitted.email,
    };

    try {
      if (mode === 'edit' && existingMember) {
        const res = await updateFamilyMember(existingMember.id, payload);
        if (!res.success) {
          setSaveError(res.error || 'Failed to update family member. Please try again.');
          return;
        }
        void navigate(`/dashboard/family/${existingMember.id}`, {
          state: { memberUpdated: true },
        });
        return;
      }

      const res = await addFamilyMember(payload);
      if (!res.success) {
        setSaveError(res.error || 'Failed to save family member. Please try again.');
        return;
      }
      void navigate(isOnboarding ? '/dashboard/family?onboarding=1' : '/dashboard/family', {
        state: { memberSaved: true },
      });
    } finally {
      setIsSaving(false);
    }
  }

  if (isEditMissing) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
            { label: copy.family.heading, to: '/dashboard/family' },
            { label: formCopy.notFoundTitle },
          ]}
        />
        <h1 className="sr-only">{formCopy.notFoundTitle}</h1>
        <ErrorState
          title={formCopy.notFoundTitle}
          description={formCopy.notFoundDescription}
          details={`memberId: ${memberId || '(empty)'}`}
        />
        <div>
          <Link
            to="/dashboard/family"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{formCopy.backToFamily}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: copy.family.heading, to: '/dashboard/family' },
          { label: mode === 'edit' ? formCopy.editHeading : formCopy.addHeading },
        ]}
      />

      <Section
        eyebrow={mode === 'edit' ? formCopy.editEyebrow : formCopy.addEyebrow}
        title={mode === 'edit' ? formCopy.editHeading : formCopy.addHeading}
        headingLevel="h1"
        description={mode === 'edit' ? formCopy.editSubtitle : formCopy.addSubtitle}
        surface="card"
        spacing="md"
      >
        <Alert variant="info">{formCopy.selfRuleNotice}</Alert>
      </Section>

      <Card padding="lg" className="border-border-strong border-t-4 border-t-brand-700">
        <form
          onSubmit={handleSubmit((values) => void handleSaveMember(values))}
          noValidate
          className="space-y-5"
        >
          {saveError && (
            <Alert variant="danger" title="Unable to Save Family Member">
              {saveError}
            </Alert>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={formCopy.fields.fullNameLabel}
              placeholder={formCopy.fields.fullNamePlaceholder}
              autoComplete="name"
              required
              disabled={isSaving}
              error={resolveError(errors.fullName?.message, formCopy.validationErrors)}
              {...register('fullName')}
            />

            <Select
              label={formCopy.fields.relationshipLabel}
              placeholder={formCopy.fields.relationshipPlaceholder}
              required
              disabled={isSaving}
              options={relationshipOptions}
              error={resolveError(errors.relationship?.message, formCopy.validationErrors)}
              {...register('relationship')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={formCopy.fields.dobLabel}
              type="date"
              autoComplete="bday"
              required
              disabled={isSaving}
              error={resolveError(errors.dateOfBirth?.message, formCopy.validationErrors)}
              {...register('dateOfBirth')}
            />

            <Select
              label={formCopy.fields.genderLabel}
              placeholder={formCopy.fields.genderPlaceholder}
              required
              disabled={isSaving}
              options={genderOptions}
              error={resolveError(errors.gender?.message, formCopy.validationErrors)}
              {...register('gender')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={formCopy.fields.mobileLabel}
              optionalText={formCopy.fields.mobileOptional}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              disabled={isSaving}
              placeholder={formCopy.fields.mobilePlaceholder}
              hint={formCopy.fields.mobileHint}
              error={resolveError(errors.mobileNumber?.message, formCopy.validationErrors)}
              leftIcon={
                <span className="font-mono text-xs font-semibold text-ink-secondary">+91</span>
              }
              className="pl-12 font-mono tracking-wider tabular-nums"
              {...register('mobileNumber')}
            />

            <Input
              label={formCopy.fields.emailLabel}
              optionalText={formCopy.fields.emailOptional}
              type="email"
              autoComplete="email"
              disabled={isSaving}
              placeholder={formCopy.fields.emailPlaceholder}
              error={resolveError(errors.email?.message, formCopy.validationErrors)}
              {...register('email')}
            />
          </div>

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:items-center">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSaving}
              loadingText={formCopy.savingLabel}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {mode === 'edit' ? formCopy.editSubmitButton : formCopy.addSubmitButton}
            </Button>
            <Link
              to={mode === 'edit' && existingMember ? `/dashboard/family/${existingMember.id}` : '/dashboard/family'}
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-border-control bg-surface-card px-5 text-base font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
            >
              {formCopy.cancelButton}
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
