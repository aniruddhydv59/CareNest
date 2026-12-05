import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  RefreshCw,
  Receipt,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  ErrorState,
  Input,
  LoadingState,
  Section,
  SuccessState,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { citizenApi } from '@/services/api';
import { useCitizenDemoStore } from '../data/citizenDemoState';
import { CITIZEN_VERIFICATION_COPY } from '../data/citizenVerificationCopy';

type PaymentStatus =
  | 'not_started'
  | 'payment_pending'
  | 'payment_successful'
  | 'payment_failed';

interface ActiveGatewayOrder {
  orderId?: string;
  gatewayOrderId: string;
  gatewayKeyId?: string;
  amountInr: number;
  currency: string;
}

interface LiveVerificationState {
  paymentStatus: PaymentStatus;
  receiptReference?: string | null;
  manualUtrNumber?: string | null;
  utrSubmittedAt?: string | null;
  paymentMethod?: 'razorpay_checkout' | 'upi_qr' | null;
  rejectionReason?: string | null;
  activeOrder?: ActiveGatewayOrder | null;
}

interface LiveProfileSummary {
  fullName: string;
  isReady: boolean;
  missingFields: string[];
}

const RAZORPAY_PAYMENT_LINK = 'https://rzp.io/rzp/cItF6KoK';

/**
 * Module C11 — ₹50.00 Member Profile Verification Payment Page ("/dashboard/verification/payment").
 * Directs citizens to the official Razorpay Payment Link and lets them submit their
 * Payment ID / UPI UTR for verification, while polling live server status.
 */
export function VerificationPaymentPage() {
  const { language } = useLanguage();
  const copy = CITIZEN_VERIFICATION_COPY[language];
  const pay = copy.payment;
  const navigate = useNavigate();
  const { applyPaymentOutcome } = useCitizenDemoStore();

  useDocumentTitle(pay.pageTitle);

  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [profileSummary, setProfileSummary] = useState<LiveProfileSummary>({
    fullName: '',
    isReady: false,
    missingFields: [],
  });
  const [verification, setVerification] = useState<LiveVerificationState>({
    paymentStatus: 'not_started',
  });
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [utrInput, setUtrInput] = useState('');
  const [isSubmittingUtr, setIsSubmittingUtr] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    async function loadInitialData() {
      try {
        const [profileRes, verifRes] = await Promise.all([
          citizenApi.getProfile(),
          citizenApi.getVerificationStatus(),
        ]);

        if (isCancelled) {
          return;
        }

        if (!profileRes.success || !profileRes.data) {
          setLoadError(profileRes.error || 'Unable to load citizen profile.');
          setIsLoadingInitial(false);
          return;
        }

        if (!verifRes.success || !verifRes.data) {
          setLoadError(verifRes.error || 'Unable to load verification status.');
          setIsLoadingInitial(false);
          return;
        }

        setLoadError(null);
        setProfileSummary({
          fullName: profileRes.data.profile.fullName || '',
          isReady: Boolean(profileRes.data.readiness?.isReady),
          missingFields: profileRes.data.readiness?.missingFields ?? [],
        });
        setVerification({
          paymentStatus: verifRes.data.paymentStatus as PaymentStatus,
          receiptReference: verifRes.data.receiptReference,
          manualUtrNumber: verifRes.data.manualUtrNumber ?? null,
          utrSubmittedAt: verifRes.data.utrSubmittedAt ?? null,
          paymentMethod: verifRes.data.paymentMethod ?? null,
          rejectionReason: verifRes.data.rejectionReason ?? null,
          activeOrder: verifRes.data.activeOrder ?? null,
        });
        setIsLoadingInitial(false);

        if (verifRes.data.paymentStatus === 'payment_successful') {
          applyPaymentOutcome('success');
          void navigate('/dashboard/verification/receipt', { replace: true });
        }
      } catch (error) {
        if (!isCancelled) {
          setLoadError(
            error instanceof Error ? error.message : 'Failed to connect to server.',
          );
          setIsLoadingInitial(false);
        }
      }
    }

    void loadInitialData();

    return () => {
      isCancelled = true;
    };
  }, [applyPaymentOutcome, navigate, reloadNonce]);

  function handleRetryLoad(): void {
    setLoadError(null);
    setIsLoadingInitial(true);
    setReloadNonce((prev) => prev + 1);
  }

  async function handleCheckPaymentStatus(): Promise<void> {
    if (isCheckingStatus) {
      return;
    }
    setActionError(null);
    setIsCheckingStatus(true);

    try {
      const verifRes = await citizenApi.getVerificationStatus();
      if (!verifRes.success || !verifRes.data) {
        setActionError(verifRes.error || 'Unable to verify payment status.');
        return;
      }

      const nextStatus = verifRes.data.paymentStatus as PaymentStatus;
      setVerification({
        paymentStatus: nextStatus,
        receiptReference: verifRes.data.receiptReference,
        manualUtrNumber: verifRes.data.manualUtrNumber ?? null,
        utrSubmittedAt: verifRes.data.utrSubmittedAt ?? null,
        paymentMethod: verifRes.data.paymentMethod ?? null,
        rejectionReason: verifRes.data.rejectionReason ?? null,
        activeOrder: verifRes.data.activeOrder ?? null,
      });

      if (nextStatus === 'payment_successful') {
        applyPaymentOutcome('success');
        void navigate('/dashboard/verification/receipt');
      } else if (nextStatus === 'payment_failed') {
        applyPaymentOutcome('failed');
      } else if (nextStatus === 'payment_pending') {
        applyPaymentOutcome('pending');
      }
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Network error checking status.',
      );
    } finally {
      setIsCheckingStatus(false);
    }
  }

  async function handleSubmitUtr(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isBusy || isSubmittingUtr) {
      return;
    }

    const cleaned = utrInput.trim();
    if (!/^[A-Za-z0-9_-]{10,32}$/.test(cleaned)) {
      setActionError(
        language === 'hi'
          ? 'कृपया 10 से 32 अक्षरों/अंकों का मान्य UPI UTR या Razorpay Payment ID दर्ज करें।'
          : 'Please enter a valid 10 to 32 character UPI UTR or Razorpay Payment ID.',
      );
      return;
    }

    setActionError(null);
    setIsSubmittingUtr(true);
    try {
      const res = await citizenApi.submitManualUtr(cleaned);
      if (!res.success || !res.data) {
        setActionError(
          res.error ||
            (language === 'hi'
              ? 'UTR सबमिट करने में त्रुटि हुई।'
              : 'Unable to submit UPI UTR reference.'),
        );
        return;
      }

      setVerification((prev) => ({
        ...prev,
        paymentStatus: 'payment_pending',
        paymentMethod: 'upi_qr',
        manualUtrNumber: res.data?.manualUtrNumber ?? cleaned,
        utrSubmittedAt: res.data?.utrSubmittedAt ?? new Date().toISOString(),
        rejectionReason: null,
      }));
      applyPaymentOutcome('pending');
      setUtrInput('');
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Network error submitting UTR.',
      );
    } finally {
      setIsSubmittingUtr(false);
    }
  }

  const isBusy = isCheckingStatus || isSubmittingUtr;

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
        </div>
      </Section>

      {actionError && (
        <Alert variant="danger" role="alert" title="Payment Error">
          {actionError}
        </Alert>
      )}

      {isLoadingInitial ? (
        <LoadingState title="Loading verification status…" />
      ) : loadError ? (
        <ErrorState
          title="Unable to Load Verification Details"
          description={loadError}
          onRetry={handleRetryLoad}
        />
      ) : verification.paymentStatus === 'payment_successful' ? (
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
      ) : !profileSummary.isReady ? (
        <div className="space-y-4">
          <ErrorState
            title={pay.incompleteRedirectTitle}
            description={
              profileSummary.missingFields.length > 0
                ? `${pay.incompleteRedirectBody} (Missing: ${profileSummary.missingFields.join(', ')})`
                : pay.incompleteRedirectBody
            }
            onRetry={handleRetryLoad}
          />
          <div>
            <Link
              to="/dashboard/profile/edit"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              {copy.overview.editProfileLink}
            </Link>
          </div>
        </div>
      ) : verification.paymentStatus === 'payment_pending' ? (
        <Card padding="lg" className="space-y-5 border-status-warning-border">
          <div className="flex items-start gap-3">
            <Clock
              className="mt-0.5 h-5 w-5 shrink-0 text-status-warning-accent"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-ink-primary">{pay.pendingTitle}</h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {verification.manualUtrNumber
                  ? language === 'hi'
                    ? `आपका UPI UTR नंबर (${verification.manualUtrNumber}) प्राप्त हो गया है। Razorpay सेटलमेंट से मिलान के बाद आपकी रसीद और 30-दिन की सत्यापन अवधि सक्रिय हो जाएगी।`
                    : `Your UPI UTR (${verification.manualUtrNumber}) has been submitted for verification. Once matched against Razorpay settlements, your receipt and 30-day window will activate.`
                  : pay.pendingBody}
              </p>
            </div>
          </div>

          {verification.manualUtrNumber && (
            <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3 text-sm">
              <span className="text-xs text-ink-muted">
                {language === 'hi' ? 'सबमिट किया गया UTR:' : 'Submitted UTR Reference:'}
              </span>{' '}
              <span className="font-mono font-semibold text-ink-primary">
                {verification.manualUtrNumber}
              </span>
            </div>
          )}

          <Alert variant="warning">{pay.pendingNoDuplicateNote}</Alert>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              isLoading={isCheckingStatus}
              disabled={isBusy}
              loadingText={pay.checkingStatusLabel}
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => void handleCheckPaymentStatus()}
            >
              {language === 'hi' ? 'भुगतान स्थिति रीफ़्रेश करें' : 'Refresh Payment Status'}
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-5">
          {verification.paymentStatus === 'payment_failed' && (
            <ErrorState
              title={pay.failedTitle}
              description={verification.rejectionReason || pay.failedBody}
            />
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
                  <dd className="mt-0.5 font-semibold text-ink-primary">
                    {profileSummary.fullName}
                  </dd>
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

            <div className="space-y-2.5">
              <p className="text-sm font-medium text-ink-primary">
                {language === 'hi'
                  ? 'Step 1: Razorpay लिंक पर अपना रजिस्टर्ड मोबाइल नंबर डालकर ₹50.00 का भुगतान करें:'
                  : 'Step 1: Pay ₹50.00 on Razorpay using your registered mobile number:'}
              </p>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={RAZORPAY_PAYMENT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-brand-700 px-5 text-base font-semibold text-ink-inverse transition-colors hover:bg-brand-800 sm:w-auto"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {language === 'hi'
                      ? 'Razorpay लिंक से ₹50.00 भुगतान करें'
                      : 'Pay ₹50.00 via Razorpay'}
                  </span>
                </a>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  isLoading={isCheckingStatus}
                  disabled={isBusy}
                  loadingText={pay.checkingStatusLabel}
                  leftIcon={<RefreshCw className="h-4 w-4" />}
                  onClick={() => void handleCheckPaymentStatus()}
                  className="w-full justify-center sm:w-auto"
                >
                  {language === 'hi'
                    ? 'भुगतान हो गया? स्थिति जाँचें'
                    : 'Already Paid? Check Status'}
                </Button>
              </div>
              <p className="text-xs text-ink-muted">
                {language === 'hi'
                  ? 'रजिस्टर्ड मोबाइल नंबर से भुगतान करने पर ऊपर "स्थिति जाँचें" दबाते ही रसीद अपने-आप खुल जाएगी (UTR भरने की ज़रूरत नहीं होगी)।'
                  : 'If you paid using your registered mobile number, click "Already Paid? Check Status" above for instant automatic verification.'}
              </p>
            </div>

            <form
              onSubmit={(e) => void handleSubmitUtr(e)}
              className="space-y-4 border-t border-border-subtle pt-4"
            >
              <p className="text-sm font-medium text-ink-primary">
                {language === 'hi'
                  ? 'वैकल्पिक (यदि अलग मोबाइल नंबर से भुगतान किया हो): Razorpay Payment ID या UPI UTR सबमिट करें:'
                  : 'Optional (if you paid with a different mobile number): Submit Payment ID or UPI UTR:'}
              </p>

              <Input
                id="upi-utr-input"
                label={
                  language === 'hi'
                    ? 'Razorpay Payment ID / UPI UTR (10–32 अक्षर/अंक)'
                    : 'Razorpay Payment ID / UPI UTR (10–32 characters)'
                }
                value={utrInput}
                onChange={(e) => setUtrInput(e.target.value)}
                placeholder={language === 'hi' ? 'जैसे pay_... या 434012345678' : 'e.g. pay_... or 434012345678'}
                hint={
                  language === 'hi'
                    ? 'Razorpay रसीद से Payment ID (pay_...) या UPI Ref / UTR नंबर दर्ज करें।'
                    : 'Enter the Payment ID (pay_...) or 12-digit UPI UTR from your Razorpay receipt.'
                }
                required
              />

              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmittingUtr}
                  disabled={isBusy}
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  className="w-full justify-center sm:w-auto"
                >
                  {language === 'hi' ? 'भुगतान विवरण सबमिट करें' : 'Submit Payment Reference'}
                </Button>
                <Link
                  to="/dashboard/verification"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-md border border-border-control bg-surface-card px-5 text-base font-medium text-ink-primary hover:bg-surface-subtle sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{pay.backToVerification}</span>
                </Link>
              </div>
            </form>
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
    </div>
  );
}
