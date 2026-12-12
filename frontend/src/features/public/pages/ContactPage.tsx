import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clock, HelpCircle, Mail, Send, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  Grid,
  Input,
  Section,
  Select,
  SuccessState,
  Textarea,
} from '@/components';
import { useLanguage } from '@/context';
import { PUBLIC_SITE_COPY } from '@/data';
import { useDocumentTitle } from '@/hooks';
import { catalogApi } from '@/services/api';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';

interface ContactFormValues {
  fullName: string;
  email: string;
  mobileNumber: string;
  topic: 'plans' | 'schemes' | 'verification' | 'security_compliance' | 'general';
  message: string;
  acknowledgeSimulation: boolean;
}

/**
 * Module A11 — Contact Us Page ("/contact").
 * Client-side validated inquiry form with bilingual EN/HI copy and simulated submission.
 */
export function ContactPage() {
  const { language } = useLanguage();
  const copy = PUBLIC_PAGES_COPY[language].contact;
  const common = PUBLIC_PAGES_COPY[language].common;
  const disclosures = PUBLIC_SITE_COPY[language].disclosures;

  useDocumentTitle(copy.pageTitle);

  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string>('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const contactFormSchema = useMemo(
    () =>
      z.object({
        fullName: z.string().trim().min(2, copy.errors.fullNameMin),
        email: z.string().trim().email(copy.errors.emailInvalid),
        mobileNumber: z
          .string()
          .trim()
          .refine(
            (value) => value === '' || /^[6-9][0-9]{9}$/.test(value),
            copy.errors.mobileInvalid,
          ),
        topic: z.enum(['plans', 'schemes', 'verification', 'security_compliance', 'general'], {
          message: copy.errors.topicRequired,
        }),
        message: z
          .string()
          .trim()
          .min(15, copy.errors.messageMin)
          .max(1000, copy.errors.messageMax),
        acknowledgeSimulation: z.boolean().refine((val) => val, {
          message: copy.errors.ackRequired,
        }),
      }),
    [copy.errors],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      mobileNumber: '',
      topic: 'general',
      message: '',
      acknowledgeSimulation: false,
    },
  });

  async function onSubmit(values: ContactFormValues): Promise<void> {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const res = await catalogApi.submitContact({
        name: values.fullName,
        email: values.email || undefined,
        mobile: values.mobileNumber || undefined,
        subject: values.topic,
        message: values.message,
        language,
      });

      if (!res.success || !res.data?.inquiryId) {
        setSubmitError(
          res.error ||
            (language === 'hi'
              ? 'पूछताछ भेजने में समस्या आई। कृपया पुनः प्रयास करें।'
              : 'Unable to submit your inquiry right now. Please try again.'),
        );
        return;
      }

      setSubmittedName(values.fullName);
      setSubmittedRef(res.data.inquiryId);
    } catch {
      setSubmitError(
        language === 'hi'
          ? 'पूछताछ भेजने में समस्या आई। कृपया पुनः प्रयास करें।'
          : 'Unable to submit your inquiry right now. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset(): void {
    setSubmittedRef(null);
    setSubmittedName('');
    setSubmitError(null);
    reset();
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <Breadcrumb
        items={[
          { label: common.home, to: ROUTES.public.home },
          { label: copy.breadcrumb },
        ]}
      />

      <Section
        eyebrow={copy.eyebrow}
        title={copy.title}
        headingLevel="h1"
        description={copy.description}
        surface="card"
        spacing="md"
        className="border-t-4 border-t-brand-700 border-border-strong"
      >
        <p className="max-w-3xl text-xs leading-relaxed text-ink-secondary sm:text-sm">
          {disclosures.independentPlatform} {disclosures.noGovernmentAffiliation}
        </p>
      </Section>


      <Grid cols={1} lgCols={3} gap="md">
        <div className="lg:col-span-2">
          {submittedRef ? (
            <SuccessState
              title={copy.successTitle}
              description={copy.successDesc(submittedName, submittedRef)}
              notice={copy.successNotice}
              action={
                <Button variant="primary" onClick={handleReset}>
                  {copy.sendAnother}
                </Button>
              }
              secondaryAction={
                <Link
                  to={ROUTES.public.faqs}
                  className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
                >
                  {copy.browseFaqs}
                </Link>
              }
            />
          ) : (
            <Card padding="md" className="border-border-strong border-t-2 border-t-brand-700">
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-ink-primary">{copy.formTitle}</h2>
                  <p className="text-xs text-ink-muted">{copy.formNotice}</p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label={copy.fullNameLabel}
                    placeholder={copy.fullNamePlaceholder}
                    required
                    autoComplete="name"
                    error={errors.fullName?.message}
                    {...register('fullName')}
                  />
                  <Input
                    label={copy.emailLabel}
                    type="email"
                    placeholder={copy.emailPlaceholder}
                    required
                    autoComplete="email"
                    error={errors.email?.message}
                    {...register('email')}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label={copy.mobileLabel}
                    optionalText={copy.optionalText}
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder={copy.mobilePlaceholder}
                    hint={copy.mobileHint}
                    error={errors.mobileNumber?.message}
                    {...register('mobileNumber')}
                  />
                  <Select
                    label={copy.topicLabel}
                    required
                    options={copy.topics}
                    error={errors.topic?.message}
                    {...register('topic')}
                  />
                </div>

                <Textarea
                  label={copy.messageLabel}
                  required
                  rows={5}
                  placeholder={copy.messagePlaceholder}
                  hint={copy.messageHint}
                  error={errors.message?.message}
                  {...register('message')}
                />

                <Checkbox
                  label={copy.ackLabel}
                  description={copy.ackDesc}
                  required
                  error={errors.acknowledgeSimulation?.message}
                  {...register('acknowledgeSimulation')}
                />

                {submitError && (
                  <Alert variant="danger" title={language === 'hi' ? 'सबमिशन त्रुटि' : 'Submission Error'}>
                    {submitError}
                  </Alert>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isSubmitting}
                    leftIcon={<Send className="h-4 w-4" />}
                  >
                    {copy.submitButton}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => reset()}>
                    {copy.clearButton}
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card padding="md" className="space-y-3">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-ink-primary">{copy.supportDeskTitle}</h2>
            </div>
            <dl className="space-y-2.5 text-sm">
              <div>
                <dt className="text-xs text-ink-muted">{copy.supportEmailLabel}</dt>
                <dd className="font-mono text-xs font-medium text-ink-primary">
                  <a
                    href="mailto:support.sbyhealthservices@gmail.com"
                    className="text-brand-700 underline-offset-4 hover:underline"
                  >
                    support.sbyhealthservices@gmail.com
                  </a>
                </dd>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">{copy.hoursLabel}</dt>
                  <dd className="text-xs text-ink-secondary">{copy.hoursValue}</dd>
                </div>
              </div>
            </dl>
          </Card>

          <Card padding="md" className="space-y-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-ink-primary">{copy.selfServiceTitle}</h2>
            </div>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  to={ROUTES.public.faqs}
                  className="inline-flex min-h-11 items-center text-brand-700 underline-offset-4 hover:underline"
                >
                  {copy.readFaqs}
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.legal.refundCancellationPolicy}
                  className="inline-flex min-h-11 items-center text-brand-700 underline-offset-4 hover:underline"
                >
                  {copy.refundPolicyLink}
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.legal.security}
                  className="inline-flex min-h-11 items-center text-brand-700 underline-offset-4 hover:underline"
                >
                  {copy.securityLink}
                </Link>
              </li>
            </ul>
          </Card>

          <Alert variant="info" title={copy.emergencyAlertTitle}>
            <span className="inline-flex items-start gap-1.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{copy.emergencyAlertBody}</span>
            </span>
          </Alert>
        </div>
      </Grid>
    </div>
  );
}
