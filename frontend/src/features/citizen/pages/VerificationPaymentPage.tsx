import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, CheckCircle2, Clock, CreditCard, RefreshCw, Receipt } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  ErrorState,
  Modal,
  RadioGroup,
  Section,
  SuccessState,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { useCitizenDemoStore } from '../data/citizenDemoState';
import {
  DEMO_PAYMENT_DELAY_MS,
  evaluateProfileReadiness,
  type DemoPaymentOutcomeMode,
} from '../data/citizenVerification';
import { CITIZEN_VERIFICATION_COPY } from '../data/citizenVerificationCopy';

/**
 * Module C11 — ₹50.00 Registration / Verification Payment UI ("/dashboard/verification/payment").
 * Enforces duplicate-payment protection, pending status-check without repay, and confirmation modal.
 */
export function VerificationPaymentPage() {
  const { language } = useLanguage();
  const copy = CITIZEN_VERIFICATION_COPY[language];
  const pay = copy.payment;
  const {
    profile,
    verification,
    applyDemoPaymentOutcome,
    resolvePendingPayment,
  } = useCitizenDemoStore();
  const navigate = useNavigate();

  useDocumentTitle(pay.pageTitle);

  const readiness = evaluateProfileReadiness(profile);
  const [selectedOutcome, setSelectedOutcome] = useState<DemoPaymentOutcomeMode>('success');
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<
    | { readonly kind: 'pay'; readonly mode: DemoPaymentOutcomeMode }
    | { readonly kind: 'check_pending'; readonly resolution: 'success' | 'failed' }
    | null
  >(null);

  const isBusy = pendingAction !== null;

  useEffect(() => {
    if (pendingAction === null) {
      return;
    }
    const timerId = window.setTimeout(() => {
      const action = pendingAction;
      setPendingAction(null);

      if (action.kind === 'pay') {
        applyDemoPaymentOutcome(action.mode);
        if (action.mode === 'success') {
          void navigate('/dashboard/verification/receipt');
        }
        return;
      }

      resolvePendingPayment(action.resolution);
      if (action.resolution === 'success') {
        void navigate('/dashboard/verification/receipt');
      }
    }, DEMO_PAYMENT_DELAY_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [pendingAction, applyDemoPaymentOutcome, resolvePendingPayment, navigate]);

  function handleConfirmDemoPay(): void {
    if (
      isBusy ||
      verification.paymentStatus === 'payment_successful' ||
      verification.paymentStatus === 'payment_pending'
    ) {
      return;
    }
    setConfirmModalOpen(false);
    setPendingAction({ kind: 'pay', mode: selectedOutcome });
  }

  function handlePendingCheck(resolution: 'success' | 'failed'): void {
    if (isBusy || verification.paymentStatus !== 'payment_pending') {
      return;
    }
    setPendingAction({ kind: 'check_pending', resolution });
  }

  const scenarioOptions = [
    {
      value: 'success',
      label: pay.scenarioOptions.success.label,
      description: pay.scenarioOptions.success.description,
    },
    {
      value: 'pending',
      label: pay.scenarioOptions.pending.label,
      description: pay.scenarioOptions.pending.description,
    },
    {
      value: 'failed',
      label: pay.scenarioOptions.failed.label,
      description: pay.scenarioOptions.failed.description,
    },
  ];

  const memberDisplayName = profile.isFallbackSession
    ? language === 'hi'
      ? 'डेमो नागरिक'
      : 'Demo Citizen'
    : profile.fullName;

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: copy.common.verification, to: '/dashboard/verification' },
          { label: pay.heading },
        ]}
      />

      <Section
        eyebrow={pay.eyebrow}
        title={pay.heading}
        headingLevel="h1"
        description={pay.subtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">
            {copy.common.feeAmount} {copy.common.feeCurrency} · {copy.common.feeFrequency}
          </Badge>
          <Badge variant="info">{copy.common.demoBadge}</Badge>
        </div>
      </Section>

      <Alert variant="info" title={pay.demoAlertTitle}>
        {pay.demoAlertBody}
      </Alert>

      {/* Already Paid — strictly block duplicate payment */}
      {verification.paymentStatus === 'payment_successful' ? (
        <SuccessState
          title={pay.alreadyPaidTitle}
          description={pay.alreadyPaidBody}
          notice={copy.common.noGuaranteeNotice}
          action={
            <Link
              to="/dashboard/verification/receipt"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              <Receipt className="h-4 w-4" aria-hidden="true" />
              <span>{pay.viewReceiptLink}</span>
            </Link>
          }
          secondaryAction={
            <Link
              to="/dashboard/verification"
              className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
            >
              {pay.backToVerification}
            </Link>
          }
        />
      ) : !readiness.isReady ? (
        <ErrorState
          title={pay.incompleteRedirectTitle}
          description={pay.incompleteRedirectBody}
        />
      ) : verification.paymentStatus === 'payment_pending' ? (
        /* Pending Payment — status check only, never forces repay */
        <Card padding="lg" className="space-y-5 border-status-warning-border">
          <div className="flex items-start gap-3">
            <Clock
              className="mt-0.5 h-5 w-5 shrink-0 text-status-warning-accent"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-ink-primary">{pay.pendingTitle}</h2>
              <p className="text-sm leading-relaxed text-ink-secondary">{pay.pendingBody}</p>
            </div>
          </div>

          <Alert variant="warning">{pay.pendingNoDuplicateNote}</Alert>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              isLoading={isBusy && pendingAction?.kind === 'check_pending' && pendingAction.resolution === 'success'}
              disabled={isBusy}
              loadingText={pay.checkingStatusLabel}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={() => handlePendingCheck('success')}
            >
              {pay.checkStatusSuccessButton}
            </Button>
            <Button
              variant="outline"
              isLoading={isBusy && pendingAction?.kind === 'check_pending' && pendingAction.resolution === 'failed'}
              disabled={isBusy}
              loadingText={pay.checkingStatusLabel}
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => handlePendingCheck('failed')}
            >
              {pay.checkStatusFailButton}
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-5">
          {verification.paymentStatus === 'payment_failed' && (
            <ErrorState title={pay.failedTitle} description={pay.failedBody} />
          )}

          <Card padding="lg" className="space-y-5 border-border-strong border-t-4 border-t-brand-700">
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
                <CreditCard className="h-5 w-5 text-brand-700" aria-hidden="true" />
                <h2 className="text-base font-semibold text-ink-primary">{pay.summaryHeading}</h2>
              </div>

              <dl className="grid grid-cols-1 gap-3 rounded-lg border border-border-subtle bg-surface-subtle p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-ink-muted">{pay.memberLabel}</dt>
                  <dd className="mt-0.5 font-semibold text-ink-primary">{memberDisplayName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">{copy.overview.amountLabel}</dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold text-brand-800 tabular-nums">
                    {copy.common.feeAmount} ({copy.common.feeCurrency})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">{copy.receipt.feeNameLabel}</dt>
                  <dd className="mt-0.5 font-medium text-ink-primary">{copy.common.feeName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">{copy.overview.frequencyLabel}</dt>
                  <dd className="mt-0.5 font-medium text-ink-primary">
                    {copy.common.feeFrequency}
                  </dd>
                </div>
              </dl>

              <Alert variant="warning">{copy.common.notInsurancePremium}</Alert>
            </div>

            <RadioGroup
              name="demo-payment-outcome"
              legend={pay.scenarioHeading}
              hint={pay.scenarioHint}
              value={selectedOutcome}
              onChange={(val) => setSelectedOutcome(val as DemoPaymentOutcomeMode)}
              options={scenarioOptions}
              variant="card"
              disabled={isBusy}
            />

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="lg"
                isLoading={isBusy}
                disabled={isBusy}
                loadingText={pay.processingLabel}
                leftIcon={<CreditCard className="h-4 w-4" />}
                onClick={() => setConfirmModalOpen(true)}
              >
                {verification.paymentStatus === 'payment_failed' ? pay.retryButton : pay.payButton}
              </Button>
              <Link
                to="/dashboard/verification"
                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-md border border-border-control bg-surface-card px-5 text-base font-medium text-ink-primary hover:bg-surface-subtle"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{pay.backToVerification}</span>
              </Link>
            </div>
          </Card>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to={ROUTES.citizen.dashboard}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand-700 underline-offset-4 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{pay.backToDashboard}</span>
        </Link>
      </div>

      <Modal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title={pay.confirmModalTitle}
        description={pay.confirmModalDescription}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmModalOpen(false)}>
              {pay.confirmModalCancel}
            </Button>
            <Button variant="primary" disabled={isBusy} onClick={handleConfirmDemoPay}>
              {pay.confirmModalProceed}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-secondary">{pay.confirmModalBody}</p>
      </Modal>
    </div>
  );
}
