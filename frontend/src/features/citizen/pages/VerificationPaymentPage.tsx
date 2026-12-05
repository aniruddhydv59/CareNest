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
  familyMembersCount?: number;
  totalMembersCount?: number;
  perMemberFeeInr?: number;
  totalFeeInr?: number;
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
const RAZORPAY_PAYMENT_LINK = 'https://rzp.io/rzp/cItF6KoK';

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
 * Directs citizens to the official Razorpay Payment Link and lets them submit their
 * Payment ID / UPI UTR for verification, while polling live server status.
 */
export function VerificationPaymentPage() {
  const { language } = useLanguage();
  const copy = CITIZEN_VERIFICATION_COPY[language];
  const pay = copy.payment;
  const navigate = useNavigate();
  const { familyMembers, applyPaymentOutcome } = useCitizenDemoStore();

  useDocumentTitle(pay.pageTitle);

  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [profileSummary, setProfileSummary] = useState<LiveProfileSummary>({
    fullName: '',
    isReady: false,
    missingFields: [],
  });
  const [mobileNumber, setMobileNumber] = useState<string | undefined>(undefined);
  const [verification, setVerification] = useState<LiveVerificationState>({
    paymentStatus: 'not_started',
  });
  const [isInitiatingOrder, setIsInitiatingOrder] = useState(false);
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
        setMobileNumber(profileRes.data.profile.mobileNumber);
        setVerification({
          paymentStatus: verifRes.data.paymentStatus as PaymentStatus,
          receiptReference: verifRes.data.receiptReference,
          manualUtrNumber: verifRes.data.manualUtrNumber ?? null,
          utrSubmittedAt: verifRes.data.utrSubmittedAt ?? null,
          paymentMethod: verifRes.data.paymentMethod ?? null,
          rejectionReason: verifRes.data.rejectionReason ?? null,
          familyMembersCount: verifRes.data.familyMembersCount,
          totalMembersCount: verifRes.data.totalMembersCount,
          perMemberFeeInr: verifRes.data.perMemberFeeInr,
          totalFeeInr: verifRes.data.totalFeeInr,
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
        'Razorpay Checkout API key is not configured yet. Please use the Razorpay Payment Link below.',
      );
    }

    const checkout = new window.Razorpay({
      key: razorpayKey,
      amount: Math.round(order.amountInr * 100),
      currency: order.currency || 'INR',
      name: 'CareNest',
      description: `Member Profile Verification (${totalMembersCount} ${totalMembersCount > 1 ? 'Members' : 'Member'})`,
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
              setVerification((prev) => ({
                ...prev,
                paymentStatus: 'payment_successful',
                receiptReference: confirmRes.data?.receiptReference,
                activeOrder: null,
              }));
              applyPaymentOutcome('success');
              void navigate('/dashboard/verification/receipt', { replace: true });
              return;
            }

            setActionError(
              confirmRes.error || 'Payment verification is still processing. Click Check Status.',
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

  async function handlePayNowCheckout(): Promise<void> {
    if (isBusy || verification.paymentStatus === 'payment_successful') {
      return;
    }
    setActionError(null);
    setIsInitiatingOrder(true);
    try {
      if (verification.activeOrder) {
        await launchRazorpayCheckout(verification.activeOrder);
        return;
      }
      const idempotencyKey =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `cn-ver-${Date.now()}`;
      const orderRes = await citizenApi.createPaymentOrder(idempotencyKey);
      if (!orderRes.success || !orderRes.data) {
        setActionError(
          orderRes.error ||
            (language === 'hi'
              ? 'ऑनलाइन चेकआउट अभी उपलब्ध नहीं है। कृपया नीचे Razorpay लिंक से भुगतान करें।'
              : 'Online Checkout is not active yet. Please pay using the Razorpay link below.'),
        );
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
  const totalMembersCount = Math.max(
    verification.totalMembersCount ?? 1,
    1 + familyMembers.length,
  );
  const perMemberFeeInr = verification.perMemberFeeInr ?? 50;
  const totalFeeInr = totalMembersCount * perMemberFeeInr;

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
                    {familyMembers.length > 0 && (
                      <span className="ml-1.5 text-xs font-normal text-ink-secondary">
                        (+{familyMembers.length}{' '}
                        {language === 'hi' ? 'परिवार सदस्य' : 'family member(s)'})
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">{copy.overview.amountLabel}</dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold text-brand-800 tabular-nums">
                    ₹{totalFeeInr}.00 ({copy.common.feeCurrency})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">{copy.receipt.feeNameLabel}</dt>
                  <dd className="mt-0.5 font-medium text-ink-primary">
                    {copy.common.feeName} ({totalMembersCount} × ₹{perMemberFeeInr})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">{copy.overview.frequencyLabel}</dt>
                  <dd className="mt-0.5 font-medium text-ink-primary">
                    {copy.common.feeFrequency}
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg border border-border-default bg-surface-card p-3.5 text-xs">
                <p className="font-semibold text-ink-primary">
                  {language === 'hi'
                    ? `शामिल सदस्य (${totalMembersCount}):`
                    : `Members Included (${totalMembersCount}):`}
                </p>
                <ul className="mt-2 space-y-1 text-ink-secondary">
                  <li className="flex items-center justify-between gap-2">
                    <span>
                      1. {profileSummary.fullName || (language === 'hi' ? 'स्वयं' : 'Self')} (
                      {language === 'hi' ? 'मुख्य सदस्य' : 'Self'})
                    </span>
                    <span className="font-mono font-semibold text-ink-primary">
                      ₹{perMemberFeeInr}.00
                    </span>
                  </li>
                  {familyMembers.map((member, idx) => (
                    <li key={member.id} className="flex items-center justify-between gap-2">
                      <span>
                        {idx + 2}. {member.fullName} ({member.relationship})
                      </span>
                      <span className="font-mono font-semibold text-ink-primary">
                        ₹{perMemberFeeInr}.00
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Alert variant="warning">{copy.common.notInsurancePremium}</Alert>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  isLoading={isInitiatingOrder}
                  disabled={isBusy}
                  loadingText={pay.processingLabel}
                  leftIcon={<CreditCard className="h-4 w-4" />}
                  onClick={() => void handlePayNowCheckout()}
                  className="w-full justify-center sm:w-auto"
                >
                  {language === 'hi'
                    ? `अभी ₹${totalFeeInr}.00 भुगतान करें`
                    : `Pay ₹${totalFeeInr}.00 Now`}
                </Button>
                <a
                  href={RAZORPAY_PAYMENT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-brand-700 bg-surface-card px-5 text-base font-semibold text-brand-800 transition-colors hover:bg-brand-50 sm:w-auto"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {language === 'hi'
                      ? 'Razorpay लिंक से भुगतान करें'
                      : 'Pay via Razorpay Link'}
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
                  ? 'रजिस्टर्ड मोबाइल नंबर से भुगतान करने पर ऊपर "स्थिति जाँचें" दबाते ही रसीद अपने-आप खुल जाएगी।'
                  : 'Use Official Razorpay Checkout ("Pay Now") for instant confirmation, or pay via the Razorpay link and click "Already Paid? Check Status".'}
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
