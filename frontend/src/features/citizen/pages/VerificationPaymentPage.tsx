import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  QrCode,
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
  Modal,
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

interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (
    event: 'payment.failed',
    handler: (response: { error?: { description?: string; reason?: string } }) => void,
  ) => void;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    contact?: string;
  };
  handler: (response: RazorpayPaymentResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayCheckoutInstance;
  }
}

const RAZORPAY_CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
const RAZORPAY_PAYMENT_LINK = 'https://rzp.io/rzp/e8jvbNp5';

function ensureRazorpayLoaded(timeoutMs = 10000): Promise<void> {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_CHECKOUT_SRC}"]`,
    );

    const timer = window.setTimeout(() => {
      reject(
        new Error(
          'Razorpay Checkout script timed out. Please disable ad blockers or check your internet connection.',
        ),
      );
    }, timeoutMs);

    const onLoad = () => {
      window.clearTimeout(timer);
      if (window.Razorpay) {
        resolve();
      } else {
        reject(new Error('Razorpay Checkout failed to initialize.'));
      }
    };

    const onError = () => {
      window.clearTimeout(timer);
      reject(
        new Error(
          'Unable to load Razorpay Checkout script. Please allow checkout.razorpay.com in your browser.',
        ),
      );
    };

    if (existing) {
      existing.addEventListener('load', onLoad, { once: true });
      existing.addEventListener('error', onError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_CHECKOUT_SRC;
    script.async = true;
    script.onload = onLoad;
    script.onerror = onError;
    document.head.appendChild(script);
  });
}

/**
 * Module C11 — ₹50.00 Member Profile Verification Payment Page ("/dashboard/verification/payment").
 * Initiates a server-side payment order, launches Razorpay Checkout, verifies signature synchronously,
 * and polls/resumes live server status.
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
  const [mobileNumber, setMobileNumber] = useState<string | undefined>(undefined);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [isInitiatingOrder, setIsInitiatingOrder] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<'razorpay_checkout' | 'upi_qr'>('upi_qr');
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
        setMobileNumber(profileRes.data.profile.mobileNumber);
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

  async function launchRazorpayCheckout(order: ActiveGatewayOrder): Promise<void> {
    await ensureRazorpayLoaded();

    const razorpayKey =
      order.gatewayKeyId || (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined);

    if (!razorpayKey || !window.Razorpay) {
      throw new Error(
        'Razorpay checkout configuration is unavailable. Please contact support.',
      );
    }

    const checkout = new window.Razorpay({
      key: razorpayKey,
      amount: Math.round(order.amountInr * 100),
      currency: order.currency || 'INR',
      name: 'CareNest',
      description: 'One-time Member Profile Verification Fee',
      order_id: order.gatewayOrderId,
      prefill: {
        name: profileSummary.fullName,
        contact: mobileNumber,
      },
      handler: (rzpResponse: RazorpayPaymentResponse) => {
        void (async () => {
          setIsCheckingStatus(true);
          setActionError(null);
          try {
            const confirmRes = await citizenApi.confirmPayment({
              gatewayOrderId: rzpResponse.razorpay_order_id || order.gatewayOrderId,
              gatewayPaymentId: rzpResponse.razorpay_payment_id,
              signature: rzpResponse.razorpay_signature,
            });

            if (confirmRes.success && confirmRes.data?.paymentStatus === 'payment_successful') {
              setVerification({
                paymentStatus: 'payment_successful',
                receiptReference: confirmRes.data.receiptReference,
                activeOrder: null,
              });
              applyPaymentOutcome('success');
              void navigate('/dashboard/verification/receipt', { replace: true });
              return;
            }

            setActionError(
              confirmRes.error || 'Payment verification is still processing. Click Refresh Status.',
            );
            await handleCheckPaymentStatus();
          } catch (err) {
            setActionError(
              err instanceof Error ? err.message : 'Unable to confirm payment signature.',
            );
          } finally {
            setIsCheckingStatus(false);
          }
        })();
      },
      modal: {
        ondismiss: () => {
          void handleCheckPaymentStatus();
        },
      },
    });

    checkout.on('payment.failed', (failureResp) => {
      const description =
        failureResp?.error?.description ||
        failureResp?.error?.reason ||
        'Payment attempt failed in Razorpay Checkout.';
      setActionError(description);
      void handleCheckPaymentStatus();
    });

    checkout.open();
  }

  async function handleConfirmPayment(): Promise<void> {
    if (
      isInitiatingOrder ||
      verification.paymentStatus === 'payment_successful' ||
      verification.paymentStatus === 'payment_pending'
    ) {
      return;
    }

    setConfirmModalOpen(false);
    setActionError(null);
    setIsInitiatingOrder(true);

    try {
      const idempotencyKey =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `cn-ver-${Date.now()}`;

      const orderRes = await citizenApi.createPaymentOrder(idempotencyKey);

      if (!orderRes.success || !orderRes.data) {
        setActionError(orderRes.error || 'Unable to create payment order.');
        return;
      }

      const activeOrder: ActiveGatewayOrder = {
        orderId: orderRes.data.orderId,
        gatewayOrderId: orderRes.data.gatewayOrderId,
        gatewayKeyId: orderRes.data.gatewayKeyId,
        amountInr: orderRes.data.amountInr,
        currency: orderRes.data.currency || 'INR',
      };

      setVerification((prev) => ({
        ...prev,
        paymentStatus: 'payment_pending',
        activeOrder,
      }));
      applyPaymentOutcome('pending');

      await launchRazorpayCheckout(activeOrder);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Payment initiation failed.',
      );
    } finally {
      setIsInitiatingOrder(false);
    }
  }

  async function handleResumePendingPayment(): Promise<void> {
    if (!verification.activeOrder || isBusy) {
      return;
    }
    setActionError(null);
    setIsInitiatingOrder(true);

    try {
      await launchRazorpayCheckout(verification.activeOrder);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Unable to reopen Razorpay Checkout.',
      );
    } finally {
      setIsInitiatingOrder(false);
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

  const isBusy = isInitiatingOrder || isCheckingStatus || isSubmittingUtr;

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
            {verification.activeOrder && (
              <Button
                variant="primary"
                isLoading={isInitiatingOrder}
                disabled={isBusy}
                loadingText={pay.processingLabel}
                leftIcon={<CreditCard className="h-4 w-4" />}
                onClick={() => void handleResumePendingPayment()}
              >
                {language === 'hi' ? '₹50.00 भुगतान पूरा करें' : 'Complete Pending ₹50.00 Payment'}
              </Button>
            )}
            <Button
              variant={verification.activeOrder ? 'outline' : 'primary'}
              isLoading={isCheckingStatus}
              disabled={isBusy}
              loadingText={pay.checkingStatusLabel}
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => void handleCheckPaymentStatus()}
            >
              Refresh Payment Status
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

          {/* Dual Payment Method Selector */}
          <Card padding="lg" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-ink-primary">
                {language === 'hi' ? 'भुगतान का तरीका चुनें' : 'Select Payment Method'}
              </h2>
              <p className="text-sm text-ink-secondary">
                {language === 'hi'
                  ? 'ऑनलाइन Razorpay चेकआउट या UPI QR स्कैन + UTR सबमिट में से कोई एक चुनें।'
                  : 'Choose between Razorpay Online Checkout or Scan & Pay via UPI QR with UTR submission.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedMethod('upi_qr');
                  setActionError(null);
                }}
                className={`flex min-w-0 w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors sm:p-4 ${
                  selectedMethod === 'upi_qr'
                    ? 'border-brand-700 bg-brand-50/60 ring-2 ring-brand-700/20'
                    : 'border-border-control bg-surface-card hover:bg-surface-subtle'
                }`}
              >
                <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink-primary">
                      {language === 'hi' ? 'UPI QR स्कैन + UTR' : 'UPI QR Scan + UTR'}
                    </span>
                    {selectedMethod === 'upi_qr' && (
                      <CheckCircle2 className="h-4 w-4 text-brand-700" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-xs text-ink-secondary">
                    {language === 'hi'
                      ? 'GPay, PhonePe, Paytm से QR स्कैन करें और 12-अंकीय UTR दर्ज करें।'
                      : 'Scan QR with GPay, PhonePe, or Paytm and submit 12-digit UTR.'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedMethod('razorpay_checkout');
                  setActionError(null);
                }}
                className={`flex min-w-0 w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors sm:p-4 ${
                  selectedMethod === 'razorpay_checkout'
                    ? 'border-brand-700 bg-brand-50/60 ring-2 ring-brand-700/20'
                    : 'border-border-control bg-surface-card hover:bg-surface-subtle'
                }`}
              >
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink-primary">
                      {language === 'hi' ? 'Razorpay ऑनलाइन चेकआउट' : 'Razorpay Online Checkout'}
                    </span>
                    {selectedMethod === 'razorpay_checkout' && (
                      <CheckCircle2 className="h-4 w-4 text-brand-700" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-xs text-ink-secondary">
                    {language === 'hi'
                      ? 'कार्ड, नेटबैंकिंग या डायनामिक UPI से तुरंत रसीद प्राप्त करें।'
                      : 'Card, Netbanking, or Dynamic UPI with instant receipt.'}
                  </p>
                </div>
              </button>
            </div>
          </Card>

          {selectedMethod === 'razorpay_checkout' ? (
            <Card padding="lg" className="space-y-5 border-border-strong">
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

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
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
                      : 'Pay ₹50.00 via Razorpay Link'}
                  </span>
                </a>
                <Button
                  variant="outline"
                  size="lg"
                  isLoading={isInitiatingOrder}
                  disabled={isBusy}
                  loadingText={pay.processingLabel}
                  leftIcon={<CreditCard className="h-4 w-4" />}
                  onClick={() => setConfirmModalOpen(true)}
                  className="w-full justify-center sm:w-auto"
                >
                  {verification.paymentStatus === 'payment_failed' ? pay.retryButton : pay.payButton}
                </Button>
                <Link
                  to="/dashboard/verification"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-md border border-border-control bg-surface-card px-5 text-base font-medium text-ink-primary hover:bg-surface-subtle sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{pay.backToVerification}</span>
                </Link>
              </div>

              <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5 text-xs text-ink-secondary">
                {language === 'hi'
                  ? 'Razorpay लिंक से भुगतान करने के बाद, कृपया ऊपर "UPI QR स्कैन + UTR" विकल्प चुनकर अपना Payment ID / UTR नंबर सबमिट करें।'
                  : 'After paying via the Razorpay link, select "UPI QR Scan + UTR" above to submit your Payment ID or UTR reference for verification.'}
              </div>
            </Card>
          ) : (
            <Card padding="lg" className="space-y-5 border-border-strong">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-ink-primary">
                  {language === 'hi'
                    ? 'Razorpay UPI QR से ₹50.00 स्कैन करके भुगतान करें'
                    : 'Scan & Pay ₹50.00 via Razorpay UPI QR'}
                </h2>
                <p className="text-sm text-ink-secondary">
                  {language === 'hi'
                    ? 'Step 1: नीचे दिया QR स्कैन कर ₹50.00 का भुगतान करें। Step 2: भुगतान के बाद मिला 12-अंकीय UTR / ट्रांज़ैक्शन नंबर नीचे सबमिट करें।'
                    : 'Step 1: Scan the QR below to pay ₹50.00. Step 2: Enter your 12-digit UPI UTR / Transaction ID below and submit.'}
                </p>
              </div>

              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:items-center lg:gap-6">
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-border-subtle bg-surface-subtle p-3.5 sm:p-4 lg:col-span-5">
                  <img
                    src="/images/razorpay-qr.jpg"
                    alt={
                      language === 'hi'
                        ? 'Razorpay UPI QR कोड'
                        : 'Razorpay UPI QR Code'
                    }
                    className="mx-auto w-full max-w-[200px] rounded-lg border border-border-default bg-white shadow-sm sm:max-w-[230px]"
                  />
                </div>

                <form
                  onSubmit={(e) => void handleSubmitUtr(e)}
                  className="min-w-0 space-y-4 lg:col-span-7"
                >
                  <Alert variant="warning">{copy.common.notInsurancePremium}</Alert>

                  <Input
                    id="upi-utr-input"
                    label={
                      language === 'hi'
                        ? 'UPI UTR / ट्रांज़ैक्शन ID (12–24 अक्षर/अंक)'
                        : 'UPI UTR / Transaction ID (12–24 characters)'
                    }
                    value={utrInput}
                    onChange={(e) => setUtrInput(e.target.value)}
                    placeholder={language === 'hi' ? 'जैसे 434012345678' : 'e.g. 434012345678'}
                    hint={
                      language === 'hi'
                        ? 'GPay / PhonePe / Paytm रसीद में "UTR" या "UPI Ref No" देखें।'
                        : 'Find the 12-digit UTR / UPI Ref No in your payment app receipt.'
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
                      {language === 'hi' ? 'UTR सबमिट करें' : 'Submit UTR Reference'}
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
              </div>
            </Card>
          )}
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
            <Button
              variant="primary"
              disabled={isBusy}
              onClick={() => void handleConfirmPayment()}
            >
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
