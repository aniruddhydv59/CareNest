import { Link } from 'react-router';
import { ArrowLeft, Printer, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  ErrorState,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { useCitizenDemoStore } from '../data/citizenDemoState';
import { formatDemoTimestamp } from '../data/citizenVerification';
import { CITIZEN_VERIFICATION_COPY } from '../data/citizenVerificationCopy';

/**
 * Module C13 — Demo Payment Receipt UI ("/dashboard/verification/receipt").
 * Renders a clearly watermarked simulated receipt with payment-only disclaimer and print button.
 */
export function VerificationReceiptPage() {
  const { language } = useLanguage();
  const copy = CITIZEN_VERIFICATION_COPY[language];
  const rec = copy.receipt;
  const { profile, verification } = useCitizenDemoStore();

  useDocumentTitle(rec.pageTitle);

  const hasValidReceipt =
    verification.paymentStatus === 'payment_successful' &&
    Boolean(verification.receiptReference) &&
    Boolean(verification.paidAtIso) &&
    Boolean(verification.deadlineIso);

  if (!hasValidReceipt || !verification.paidAtIso || !verification.deadlineIso) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
            { label: copy.common.verification, to: '/dashboard/verification' },
            { label: rec.heading },
          ]}
        />
        <h1 className="sr-only">{rec.heading}</h1>
        <ErrorState title={rec.unavailableTitle} description={rec.unavailableDescription} />
        <div>
          <Link
            to="/dashboard/verification"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{rec.goToVerificationButton}</span>
          </Link>
        </div>
      </div>
    );
  }

  const memberName = profile.isFallbackSession
    ? language === 'hi'
      ? 'डेमो नागरिक'
      : 'Demo Citizen'
    : profile.fullName;

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <Breadcrumb
          items={[
            { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
            { label: copy.common.verification, to: '/dashboard/verification' },
            { label: rec.heading },
          ]}
        />
      </div>

      <Section
        eyebrow={rec.eyebrow}
        title={rec.heading}
        headingLevel="h1"
        actions={
          <Button
            variant="outline"
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={() => window.print()}
            className="print:hidden"
          >
            {rec.printButton}
          </Button>
        }
        surface="card"
        spacing="lg"
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-ink-inverse"
              >
                CN
              </span>
              <div>
                <p className="text-base font-bold text-ink-primary">CareNest</p>
                <p className="text-xs text-ink-muted">{copy.common.demoBadge}</p>
              </div>
            </div>
            <Badge variant="warning" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
              {rec.simulatedWatermark}
            </Badge>
          </div>

          <Alert variant="info">{rec.notTaxInvoiceNotice}</Alert>

          <Card variant="subtle" padding="md" className="border-2 border-brand-700/25 border-t-4 border-t-brand-700">
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink-muted">{rec.referenceLabel}</dt>
                <dd className="mt-0.5 font-mono font-semibold text-ink-primary tabular-nums">
                  {verification.receiptReference}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{rec.statusLabel}</dt>
                <dd className="mt-0.5 font-semibold text-status-success-text">
                  {rec.statusValue}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{rec.memberNameLabel}</dt>
                <dd className="mt-0.5 font-semibold text-ink-primary">{memberName}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{rec.feeNameLabel}</dt>
                <dd className="mt-0.5 font-medium text-ink-primary">{copy.common.feeName}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{rec.amountLabel}</dt>
                <dd className="mt-0.5 font-mono text-lg font-bold text-brand-800 tabular-nums">
                  {copy.common.feeAmount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{rec.currencyLabel}</dt>
                <dd className="mt-0.5 font-mono font-medium text-ink-primary">
                  {copy.common.feeCurrency}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{rec.paymentDateLabel}</dt>
                <dd className="mt-0.5 font-mono font-medium text-ink-primary tabular-nums">
                  {formatDemoTimestamp(verification.paidAtIso, language)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{rec.deadlineLabel}</dt>
                <dd className="mt-0.5 font-mono font-medium text-ink-primary tabular-nums">
                  {formatDemoTimestamp(verification.deadlineIso, language)}
                </dd>
              </div>
            </dl>
          </Card>

          <Alert variant="warning" title={rec.paymentOnlyDisclaimerTitle}>
            {rec.paymentOnlyDisclaimerBody}
          </Alert>
        </div>
      </Section>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Link
          to="/dashboard/verification"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{rec.backToVerification}</span>
        </Link>
        <Link
          to={ROUTES.citizen.dashboard}
          className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
        >
          {rec.backToDashboard}
        </Link>
      </div>
    </div>
  );
}
