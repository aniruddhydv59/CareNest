import { Link } from 'react-router';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  FileText,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Card,
  Grid,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import {
  calculateProfileCompletion,
  useCitizenDemoStore,
} from '../data/citizenDemoState';
import {
  computeRemainingVerificationDays,
  evaluateProfileReadiness,
  formatDemoTimestamp,
} from '../data/citizenVerification';
import { CITIZEN_VERIFICATION_COPY } from '../data/citizenVerificationCopy';

/**
 * Module C9 — Member Profile Verification Overview ("/dashboard/verification").
 * Displays readiness checklist, ₹50.00 one-time platform fee info, and 30-day timeline post-payment.
 */
export function MemberVerificationPage() {
  const { language } = useLanguage();
  const copy = CITIZEN_VERIFICATION_COPY[language];
  const ov = copy.overview;
  const { profile, familyMembers, documents, verification } = useCitizenDemoStore();

  useDocumentTitle(ov.pageTitle);

  const readiness = evaluateProfileReadiness(profile);
  const completion = calculateProfileCompletion(profile);
  const isPaid =
    verification.paymentStatus === 'payment_successful' &&
    Boolean(verification.paidAtIso) &&
    Boolean(verification.deadlineIso);

  const remainingDays =
    isPaid && verification.deadlineIso
      ? computeRemainingVerificationDays(verification.deadlineIso)
      : null;

  const statusBadgeVariant =
    verification.paymentStatus === 'payment_successful'
      ? 'success'
      : verification.paymentStatus === 'payment_pending'
        ? 'warning'
        : verification.paymentStatus === 'payment_failed'
          ? 'danger'
          : 'neutral';

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: ov.heading },
        ]}
      />

      <Section
        eyebrow={ov.eyebrow}
        title={ov.heading}
        headingLevel="h1"
        description={ov.subtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={statusBadgeVariant} icon={<ShieldCheck className="h-3.5 w-3.5" />}>
            {copy.common.statuses[verification.paymentStatus]}
          </Badge>
          <Badge variant="info">{copy.common.demoBadge}</Badge>
          <Badge variant="brand">
            {copy.common.feeAmount} {copy.common.feeCurrency} · {copy.common.feeFrequency}
          </Badge>
        </div>
      </Section>

      <Alert variant="info" title={ov.demoAlertTitle}>
        {ov.demoAlertBody}
      </Alert>

      {/* 30-Day Verification Timeline — shown ONLY after successful simulated payment with paidAt */}
      {isPaid && verification.paidAtIso && verification.deadlineIso && remainingDays !== null && (
        <Section
          title={ov.timelineTitle}
          surface="card"
          spacing="md"
          actions={
            <Link
              to="/dashboard/verification/receipt"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
            >
              <Receipt className="h-4 w-4" aria-hidden="true" />
              <span>{ov.viewReceiptButton}</span>
            </Link>
          }
        >
          <div className="space-y-5">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
                <dt className="text-xs text-ink-muted">{ov.paymentDateLabel}</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-ink-primary tabular-nums">
                  {formatDemoTimestamp(verification.paidAtIso, language)}
                </dd>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
                <dt className="text-xs text-ink-muted">{ov.deadlineLabel}</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-ink-primary tabular-nums">
                  {formatDemoTimestamp(verification.deadlineIso, language)}
                </dd>
              </div>
              <div className="rounded-lg border border-brand-200 bg-brand-50 p-3.5">
                <dt className="text-xs text-brand-800">{ov.timelineTitle}</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm font-bold text-brand-900 tabular-nums">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{ov.remainingDaysLabel(remainingDays)}</span>
                </dd>
              </div>
            </dl>

            <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {ov.timelineSteps.map((step) => (
                <li
                  key={step.title}
                  className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5"
                >
                  <p className="text-xs font-semibold text-ink-primary sm:text-sm">{step.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{step.detail}</p>
                </li>
              ))}
            </ol>

            <Alert variant="warning">{ov.timelineNoGuarantee}</Alert>
          </div>
        </Section>
      )}

      {/* Profile Readiness & Fee Summary */}
      <Grid cols={1} lgCols={2} gap="md">
        <Card padding="md" className="flex flex-col justify-between gap-4 border-border-strong border-t-4 border-t-brand-700">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <h2 className="text-base font-semibold text-ink-primary">{ov.readinessTitle}</h2>
              <Badge
                variant={readiness.isReady ? 'success' : 'warning'}
                size="sm"
                icon={
                  readiness.isReady ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <ShieldAlert className="h-3.5 w-3.5" />
                  )
                }
              >
                {readiness.isReady ? ov.readinessCompleteBadge : ov.readinessIncompleteBadge}
              </Badge>
            </div>

            <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5 text-xs">
              <p className="font-semibold text-ink-primary">{ov.profileSummaryTitle}</p>
              <p className="mt-1 text-ink-secondary">
                {ov.completionLabel(
                  completion.filledCount,
                  completion.totalCount,
                  completion.percentage,
                )}
              </p>
            </div>

            {readiness.isReady ? (
              <p className="text-sm leading-relaxed text-status-success-text">
                {ov.readinessReadyText}
              </p>
            ) : (
              <div className="space-y-2.5">
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {ov.readinessMissingText}
                </p>
                <ul className="list-disc space-y-1 pl-5 text-xs font-medium text-status-danger-text sm:text-sm">
                  {readiness.missingFieldKeys.map((key) => (
                    <li key={key}>{copy.common.requiredFieldNames[key]}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="border-t border-border-subtle pt-3">
            <Link
              to="/dashboard/profile/edit"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>{ov.editProfileLink}</span>
            </Link>
          </div>
        </Card>

        <Card padding="md" className="flex flex-col justify-between gap-4 border-border-strong border-t-4 border-t-brand-700">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
              <CreditCard className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-ink-primary">{ov.feeCardTitle}</h2>
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border-subtle bg-surface-subtle p-3.5 text-xs">
              <div>
                <dt className="text-ink-muted">{ov.amountLabel}</dt>
                <dd className="mt-0.5 font-mono text-lg font-bold text-brand-800 tabular-nums">
                  {copy.common.feeAmount}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">{ov.currencyLabel}</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink-primary">
                  {copy.common.feeCurrency}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">{ov.frequencyLabel}</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink-primary">
                  {copy.common.feeFrequency}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">{ov.statusCardTitle}</dt>
                <dd className="mt-0.5 text-xs font-semibold text-ink-primary">
                  {copy.common.statuses[verification.paymentStatus]}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-ink-muted">{ov.purposeLabel}</dt>
                <dd className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                  {copy.common.feePurpose}
                </dd>
              </div>
            </dl>

            <Alert variant="warning">{copy.common.notInsurancePremium}</Alert>
          </div>

          <div className="space-y-2 border-t border-border-subtle pt-3">
            {verification.paymentStatus === 'payment_successful' ? (
              <Link
                to="/dashboard/verification/receipt"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
              >
                <Receipt className="h-4 w-4" aria-hidden="true" />
                <span>{ov.viewReceiptButton}</span>
              </Link>
            ) : verification.paymentStatus === 'payment_pending' ? (
              <Link
                to="/dashboard/verification/payment"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-secondary-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-secondary-800"
              >
                <span>{ov.checkPendingButton}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : readiness.isReady ? (
              <Link
                to="/dashboard/verification/payment"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
              >
                <span>
                  {verification.paymentStatus === 'payment_failed'
                    ? ov.retryPaymentButton
                    : ov.proceedToPaymentButton}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <p className="rounded-lg border border-border-subtle bg-surface-subtle px-3 py-2.5 text-xs font-medium text-ink-muted">
                {ov.completeProfileFirstHint}
              </p>
            )}
          </div>
        </Card>
      </Grid>

      {/* Household & Supporting Local Documents Context (non-mandatory) */}
      <Grid cols={1} mdCols={2} gap="md">
        <Card padding="md" className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-brand-700" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink-primary">{ov.familySummaryTitle}</h2>
          </div>
          <p className="text-sm font-medium text-ink-primary">
            {ov.familySummaryCount(familyMembers.length)}
          </p>
          <p className="text-xs leading-relaxed text-ink-secondary">{ov.familySummaryNote}</p>
        </Card>

        <Card padding="md" className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-brand-700" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-ink-primary">{ov.supportingDocsTitle}</h2>
            </div>
            <Link
              to="/dashboard/documents"
              className="text-xs font-medium text-brand-700 underline-offset-4 hover:underline"
            >
              {ov.manageDocsLink}
            </Link>
          </div>
          <p className="text-sm font-medium text-ink-primary">
            {ov.supportingDocsLocalCount(documents.length)}
          </p>
          <p className="text-xs leading-relaxed text-ink-secondary">
            {ov.supportingDocsDistinction}
          </p>
        </Card>
      </Grid>
    </div>
  );
}
