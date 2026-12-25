import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Clock,
  CreditCard,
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
  paidAmountInr?: number;
  verifiedMembersCount?: number;
  remainingMembersCount?: number;
  remainingFeeInr?: number;
  dailyPaymentLimit?: number;
  dailyPaidUsersCount?: number;
  paymentLimitReached?: boolean;
  paymentBlockedMessage?: string | null;
  activeOrder?: ActiveGatewayOrder | null;
}

interface LiveProfileSummary {
  fullName: string;
  mobileNumber?: string;
  email?: string;
  isReady: boolean;
  missingFields: string[];
}

const RAZORPAY_PAYMENT_LINK = 'https://pages.razorpay.com/pl_U90r3EZBp7GpwI/view';
const RAZORPAY_FALLBACK_EMAIL = 'support.sbyhealthservices@gmail.com';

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
  const [verification, setVerification] = useState<LiveVerificationState>({
    paymentStatus: 'not_started',
  });
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [hasOpenedPayment, setHasOpenedPayment] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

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
          mobileNumber: profileRes.data.profile.mobileNumber || undefined,
          email: profileRes.data.profile.email || undefined,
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
          familyMembersCount: verifRes.data.familyMembersCount,
          totalMembersCount: verifRes.data.totalMembersCount,
          perMemberFeeInr: verifRes.data.perMemberFeeInr,
          totalFeeInr: verifRes.data.totalFeeInr,
          paidAmountInr: verifRes.data.paidAmountInr,
          verifiedMembersCount: verifRes.data.verifiedMembersCount,
          remainingMembersCount: verifRes.data.remainingMembersCount,
          remainingFeeInr: verifRes.data.remainingFeeInr,
          dailyPaymentLimit: verifRes.data.dailyPaymentLimit,
          dailyPaidUsersCount: verifRes.data.dailyPaidUsersCount,
          paymentLimitReached: Boolean(verifRes.data.paymentLimitReached),
          paymentBlockedMessage: verifRes.data.paymentBlockedMessage ?? null,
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

  const handleCheckPaymentStatus = useCallback(async (): Promise<void> => {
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
        familyMembersCount: verifRes.data.familyMembersCount,
        totalMembersCount: verifRes.data.totalMembersCount,
        perMemberFeeInr: verifRes.data.perMemberFeeInr,
        totalFeeInr: verifRes.data.totalFeeInr,
        paidAmountInr: verifRes.data.paidAmountInr,
        verifiedMembersCount: verifRes.data.verifiedMembersCount,
        remainingMembersCount: verifRes.data.remainingMembersCount,
        remainingFeeInr: verifRes.data.remainingFeeInr,
        dailyPaymentLimit: verifRes.data.dailyPaymentLimit,
        dailyPaidUsersCount: verifRes.data.dailyPaidUsersCount,
        paymentLimitReached: Boolean(verifRes.data.paymentLimitReached),
        paymentBlockedMessage: verifRes.data.paymentBlockedMessage ?? null,
        activeOrder: verifRes.data.activeOrder ?? null,
      });

      if (nextStatus === 'payment_successful') {
        applyPaymentOutcome('success');
        void navigate('/dashboard/verification/receipt', { replace: true });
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
  }, [applyPaymentOutcome, isCheckingStatus, navigate]);

  useEffect(() => {
    if (
      (!hasOpenedPayment && verification.paymentStatus !== 'payment_pending') ||
      verification.paymentStatus === 'payment_successful'
    ) {
      return;
    }

    const pollTimer = window.setInterval(() => {
      void handleCheckPaymentStatus();
    }, 4000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void handleCheckPaymentStatus();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      window.clearInterval(pollTimer);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [hasOpenedPayment, verification.paymentStatus, handleCheckPaymentStatus]);

  const isBusy = isCheckingStatus;
  const totalMembersCount = Math.max(
    verification.totalMembersCount ?? 1,
    1 + familyMembers.length,
  );
  const perMemberFeeInr = verification.perMemberFeeInr ?? 50;
  const totalFeeInr = totalMembersCount * perMemberFeeInr;
  const paidAmountInr = verification.paidAmountInr ?? 0;
  const verifiedMembersCount =
    verification.verifiedMembersCount ??
    Math.min(totalMembersCount, Math.floor(paidAmountInr / perMemberFeeInr));
  const remainingMembersCount =
    verification.remainingMembersCount ?? Math.max(0, totalMembersCount - verifiedMembersCount);
  const remainingFeeInr = verification.remainingFeeInr ?? Math.max(0, totalFeeInr - paidAmountInr);
  const payableMembersCount = remainingMembersCount > 0 ? remainingMembersCount : totalMembersCount;
  const payableFeeInr =
    paidAmountInr > 0 && remainingFeeInr > 0 ? remainingFeeInr : totalFeeInr;

  function handleOpenPaymentLink(): void {
    if (
      isBusy ||
      verification.paymentStatus === 'payment_successful' ||
      verification.paymentLimitReached
    ) {
      return;
    }
    setActionError(null);
    setHasOpenedPayment(true);
    const params = new URLSearchParams();
    params.set('amount', String(payableMembersCount));
    params.set('email', profileSummary.email?.trim() || RAZORPAY_FALLBACK_EMAIL);
    if (profileSummary.mobileNumber?.trim()) {
      params.set('phone', profileSummary.mobileNumber.trim());
    }
    const targetUrl = `${RAZORPAY_PAYMENT_LINK}?${params.toString()}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  }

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

              {paidAmountInr > 0 && remainingFeeInr > 0 && (
                <Alert
                  variant="info"
                  title={
                    language === 'hi'
                      ? `आंशिक भुगतान प्राप्त (${verifiedMembersCount}/${totalMembersCount} सदस्य कवर)`
                      : `Partial Payment Received (${verifiedMembersCount} of ${totalMembersCount} Members Covered)`
                  }
                >
                  <div className="space-y-2">
                    <p>
                      {language === 'hi'
                        ? `₹${paidAmountInr}.00 का भुगतान प्राप्त हो चुका है — ${verifiedMembersCount} सदस्य सत्यापन के लिए कवर हैं। शेष ${remainingMembersCount} सदस्य के लिए ₹${remainingFeeInr}.00 भुगतान बाकी है।`
                        : `₹${paidAmountInr}.00 has been received, covering ${verifiedMembersCount} member(s) for verification. ₹${remainingFeeInr}.00 remains for ${remainingMembersCount} member(s).`}
                    </p>
                    <Link
                      to="/dashboard/verification/receipt"
                      className="inline-flex items-center font-medium text-brand-700 underline underline-offset-4 hover:text-brand-800"
                    >
                      {language === 'hi' ? 'वर्तमान रसीद देखें' : 'View Partial Payment Receipt'}
                    </Link>
                  </div>
                </Alert>
              )}
            </div>

            <div className="space-y-2.5">
              {verification.paymentLimitReached && (
                <Alert
                  variant="danger"
                  title={
                    language === 'hi'
                      ? 'सर्वर अभी व्यस्त है — कृपया 24 घंटे बाद प्रयास करें'
                      : 'Server Busy — Please Try Again After 24 Hours'
                  }
                >
                  {language === 'hi'
                    ? 'आज के लिए 500 उपयोगकर्ताओं की दैनिक भुगतान सीमा पूरी हो चुकी है। कृपया 24 घंटे बाद पुनः प्रयास करें।'
                    : verification.paymentBlockedMessage ||
                      'Server is currently busy due to high daily payment volume (500 users/day limit reached). Please try again after 24 hours.'}
                </Alert>
              )}

              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  disabled={isBusy || Boolean(verification.paymentLimitReached)}
                  leftIcon={<CreditCard className="h-4 w-4" />}
                  onClick={handleOpenPaymentLink}
                  className="w-full justify-center sm:w-auto"
                >
                  {language === 'hi'
                    ? `अभी ₹${payableFeeInr}.00 भुगतान करें`
                    : `Pay ₹${payableFeeInr}.00 Now`}
                </Button>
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
                  ? 'भुगतान करने के लिए "अभी भुगतान करें" पर क्लिक करें। भुगतान पूरा होते ही आपकी रसीद और डैशबोर्ड स्थिति अपने-आप खुल जाएगी।'
                  : `Click "Pay ₹${payableFeeInr}.00 Now" to open the Razorpay payment page. Once payment completes, your receipt will open automatically.`}
              </p>
            </div>

            <div className="border-t border-border-subtle pt-4">
              <Link
                to="/dashboard/verification"
                className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-md border border-border-control bg-surface-card px-5 text-base font-medium text-ink-primary hover:bg-surface-subtle sm:w-auto"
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
    </div>
  );
}
