import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  Globe,
  LogOut,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Grid,
  Modal,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { maskIndianMobile } from '@/features/authentication';
import { useDocumentTitle } from '@/hooks';
import { citizenApi, clearStoredTokens, type CitizenProfileData } from '@/services/api';
import { cn, formatIstDateTime } from '@/utils';
import { useCitizenDemoStore } from '../data/citizenDemoState';
import { CITIZEN_SETTINGS_COPY } from '../data/citizenSettingsCopy';

/**
 * Module C22 — Account Settings Page ("/dashboard/settings").
 * Displays demo account info, English/Hindi preferences, and demo session/logout/expiry controls.
 */
export function AccountSettingsPage() {
  const { language, setLanguage } = useLanguage();
  const copy = CITIZEN_SETTINGS_COPY[language];
  const st = copy.settings;
  const { profile, requestLogoutModal, simulateSessionExpiry } = useCitizenDemoStore();

  useDocumentTitle(st.pageTitle);
  const navigate = useNavigate();

  const [liveProfile, setLiveProfile] = useState<CitizenProfileData | null>(null);
  const [consents, setConsents] = useState<
    Array<{
      consentType: 'terms_of_service' | 'privacy_policy' | 'marketing';
      granted: boolean;
      policyVersion: string;
      grantedAt: string;
      withdrawnAt?: string | null;
    }>
  >([]);
  const [isUpdatingConsent, setIsUpdatingConsent] = useState(false);
  const [isExportingData, setIsExportingData] = useState(false);
  const [consentFeedback, setConsentFeedback] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    citizenApi
      .getProfile()
      .then((res) => {
        if (active && res.success && res.data?.profile) {
          setLiveProfile(res.data.profile);
        }
      })
      .catch(() => {});
    citizenApi
      .getConsents()
      .then((res) => {
        if (active && res.success && Array.isArray(res.data)) {
          setConsents(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const marketingConsent = consents.find((c) => c.consentType === 'marketing');
  const marketingGranted = Boolean(marketingConsent?.granted);

  async function handleToggleMarketingConsent(): Promise<void> {
    setIsUpdatingConsent(true);
    setConsentFeedback(null);
    try {
      const next = !marketingGranted;
      const res = await citizenApi.updateConsent('marketing', next);
      if (res.success && res.data) {
        setConsents((prev) => {
          const rest = prev.filter((item) => item.consentType !== 'marketing');
          return [...rest, res.data!];
        });
        setConsentFeedback(
          next
            ? language === 'hi'
              ? 'वैकल्पिक अपडेट सहमति सक्रिय की गई।'
              : 'Optional scheme updates consent enabled.'
            : language === 'hi'
              ? 'वैकल्पिक अपडेट सहमति वापस ले ली गई है।'
              : 'Optional scheme updates consent withdrawn.',
        );
      }
    } finally {
      setIsUpdatingConsent(false);
    }
  }

  async function handleExportMyData(): Promise<void> {
    setIsExportingData(true);
    setConsentFeedback(null);
    try {
      const res = await citizenApi.exportData();
      if (res.success && res.data) {
        const blob = new Blob([JSON.stringify(res.data, null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `carenest-personal-data-${new Date().toISOString().slice(0, 10)}.json`;
        anchor.click();
        URL.revokeObjectURL(url);
        setConsentFeedback(
          language === 'hi'
            ? 'आपका व्यक्तिगत डेटा JSON फ़ाइल के रूप में डाउनलोड हो गया है।'
            : 'Your personal data export has been downloaded.',
        );
      }
    } finally {
      setIsExportingData(false);
    }
  }

  async function handleConfirmDeleteAccount(): Promise<void> {
    setIsDeletingAccount(true);
    setDeleteError(null);
    try {
      const res = await citizenApi.deleteAccount();
      if (res.success) {
        clearStoredTokens();
        setDeleteModalOpen(false);
        void navigate('/', { replace: true });
      } else {
        setDeleteError(res.error || 'Unable to delete account right now.');
      }
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Unable to delete account.');
    } finally {
      setIsDeletingAccount(false);
    }
  }

  const displayName =
    liveProfile?.fullName ||
    (profile.isFallbackSession
      ? language === 'hi'
        ? 'नागरिक'
        : 'Citizen'
      : profile.fullName);
  const maskedMobile = liveProfile?.mobileNumber
    ? maskIndianMobile(liveProfile.mobileNumber)
    : profile.maskedMobile;
  const displayEmail = liveProfile?.email || profile.email || copy.common.notProvided;
  const lastLoginLabel =
    formatIstDateTime(liveProfile?.lastLoginAt, language) ??
    (language === 'hi' ? 'सक्रिय सत्र' : 'Active session');

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: copy.common.dashboard, to: ROUTES.citizen.dashboard },
          { label: st.heading },
        ]}
      />

      <Section
        eyebrow={st.eyebrow}
        title={st.heading}
        headingLevel="h1"
        description={st.subtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info">{copy.common.badge}</Badge>
          <Badge variant="brand">{st.accountTypeValue}</Badge>
        </div>
      </Section>

      <Alert variant="info" title={st.alertTitle}>
        {st.alertBody}
      </Alert>

      {/* A. Account Information */}
      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-brand-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink-primary">{st.accountHeading}</h2>
          </div>
          <Link
            to="/dashboard/profile"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand-700 underline-offset-4 hover:underline"
          >
            <span>{st.manageProfileLink}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs text-ink-muted">{st.fullNameLabel}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-primary">{displayName}</dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs text-ink-muted">{st.mobileLabel}</dt>
            <dd className="mt-1 font-mono text-sm font-medium text-ink-primary tabular-nums">
              {maskedMobile}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs text-ink-muted">{st.emailLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary break-words">
              {displayEmail}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs text-ink-muted">{st.accountTypeLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary">{st.accountTypeValue}</dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5 sm:col-span-2">
            <dt className="text-xs text-ink-muted">
              {language === 'hi' ? 'अंतिम लॉगिन समय' : 'Last Login Time'}
            </dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary">{lastLoginLabel}</dd>
          </div>
        </dl>
      </Card>

      {/* B. Language Preferences */}
      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <div className="space-y-1 border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-brand-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink-primary">{st.languageHeading}</h2>
          </div>
          <p className="text-sm text-ink-secondary">{st.languageDescription}</p>
        </div>

        <Grid cols={1} smCols={2} gap="sm">
          <button
            type="button"
            aria-pressed={language === 'en'}
            onClick={() => setLanguage('en')}
            className={cn(
              'flex min-h-12 items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors duration-150',
              language === 'en'
                ? 'border-brand-700 bg-brand-50 text-brand-900'
                : 'border-border-strong bg-surface-card text-ink-primary hover:bg-surface-subtle',
            )}
          >
            <span className="text-sm font-semibold">{st.englishOption}</span>
            {language === 'en' && (
              <Badge variant="brand" size="sm" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                {st.selectedBadge}
              </Badge>
            )}
          </button>

          <button
            type="button"
            lang="hi"
            aria-pressed={language === 'hi'}
            onClick={() => setLanguage('hi')}
            className={cn(
              'flex min-h-12 items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors duration-150',
              language === 'hi'
                ? 'border-brand-700 bg-brand-50 text-brand-900'
                : 'border-border-strong bg-surface-card text-ink-primary hover:bg-surface-subtle',
            )}
          >
            <span className="text-sm font-semibold">{st.hindiOption}</span>
            {language === 'hi' && (
              <Badge variant="brand" size="sm" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                {st.selectedBadge}
              </Badge>
            )}
          </button>
        </Grid>
      </Card>

      {/* C. Session Information & Controls */}
      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
          <ShieldCheck className="h-5 w-5 text-brand-700" aria-hidden="true" />
          <h2 className="text-base font-semibold text-ink-primary">{st.sessionHeading}</h2>
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs text-ink-muted">{st.sessionStatusLabel}</dt>
            <dd className="mt-1 text-sm font-semibold text-status-success-text">
              {st.sessionStatusActive}
            </dd>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-subtle p-3.5">
            <dt className="text-xs text-ink-muted">{st.sessionTypeLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-ink-primary">{st.sessionTypeValue}</dd>
          </div>
        </dl>

        <Alert variant="warning">{st.sessionNotice}</Alert>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
          <Button
            variant="danger"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={requestLogoutModal}
          >
            {st.logoutButton}
          </Button>
          <Button
            variant="outline"
            leftIcon={<Clock className="h-4 w-4" />}
            onClick={simulateSessionExpiry}
          >
            {st.simulateExpiryButton}
          </Button>
        </div>

        <p className="text-xs text-ink-muted">{st.simulateExpiryHint}</p>
      </Card>

      {/* D. Privacy & Consent Preferences */}
      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-brand-700">
        <div className="space-y-1 border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink-primary">
              {language === 'hi' ? 'गोपनीयता एवं सहमति प्रबंधन' : 'Privacy & Consent Management'}
            </h2>
          </div>
          <p className="text-sm text-ink-secondary">
            {language === 'hi'
              ? 'अपनी दर्ज की गई सहमतियाँ देखें और वैकल्पिक अपडेट सहमति कभी भी वापस लें।'
              : 'Review your recorded consents and withdraw optional communications consent anytime.'}
          </p>
        </div>

        {consentFeedback && <Alert variant="success">{consentFeedback}</Alert>}

        <div className="space-y-2.5">
          {consents.length > 0 && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {consents.map((item) => (
                <div
                  key={item.consentType}
                  className="rounded-lg border border-border-subtle bg-surface-subtle p-3 text-xs"
                >
                  <p className="font-semibold text-ink-primary">
                    {item.consentType === 'terms_of_service'
                      ? 'Terms of Service'
                      : item.consentType === 'privacy_policy'
                        ? 'Privacy Policy'
                        : 'Optional Alerts'}
                  </p>
                  <p className="mt-1 text-ink-secondary">
                    {item.granted ? 'Granted' : 'Withdrawn'} · v{item.policyVersion}
                  </p>
                  <p className="mt-0.5 text-ink-muted">
                    {formatIstDateTime(item.withdrawnAt || item.grantedAt, language) ?? ''}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-default bg-surface-subtle p-3.5">
            <div>
              <p className="text-sm font-semibold text-ink-primary">
                {language === 'hi'
                  ? 'वैकल्पिक योजना अपडेट और सहायता सूचनाएँ'
                  : 'Optional Scheme Updates & Alerts'}
              </p>
              <p className="text-xs text-ink-secondary">
                {marketingGranted
                  ? language === 'hi'
                    ? 'वर्तमान में सक्रिय — आप इसे कभी भी वापस ले सकते हैं।'
                    : 'Currently granted — you can withdraw this consent anytime.'
                  : language === 'hi'
                    ? 'वर्तमान में वापस ली गई / बंद है।'
                    : 'Currently withdrawn / not opted in.'}
              </p>
            </div>
            <Button
              type="button"
              variant={marketingGranted ? 'outline' : 'primary'}
              size="sm"
              isLoading={isUpdatingConsent}
              onClick={() => void handleToggleMarketingConsent()}
            >
              {marketingGranted
                ? language === 'hi'
                  ? 'सहमति वापस लें'
                  : 'Withdraw Consent'
                : language === 'hi'
                  ? 'सहमति दें'
                  : 'Grant Consent'}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-4 text-xs font-medium text-brand-700">
            <Link to="/privacy" className="underline underline-offset-4 hover:text-brand-800">
              {language === 'hi' ? 'गोपनीयता नीति पढ़ें' : 'Read Privacy Policy'}
            </Link>
            <Link
              to={ROUTES.legal.termsAndConditions}
              className="underline underline-offset-4 hover:text-brand-800"
            >
              {language === 'hi' ? 'सेवा की शर्तें' : 'Terms of Service'}
            </Link>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isExportingData}
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => void handleExportMyData()}
          >
            {language === 'hi' ? 'मेरा डेटा डाउनलोड करें (JSON)' : 'Download My Data (JSON)'}
          </Button>
        </div>
      </Card>

      {/* E. Permanent Account Deletion */}
      <Card padding="md" className="space-y-4 border-border-strong border-t-4 border-t-status-danger-border">
        <div className="space-y-1 border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-status-danger-text" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink-primary">
              {language === 'hi' ? 'खाता स्थायी रूप से हटाएँ' : 'Delete Account Permanently'}
            </h2>
          </div>
          <p className="text-sm text-ink-secondary">
            {language === 'hi'
              ? 'आपका प्रोफ़ाइल, परिवार के सदस्य, अपलोड किए गए दस्तावेज़, और आवेदन डेटा स्थायी रूप से हटा दिया जाएगा।'
              : 'Permanently deletes your account, profile, family members, uploaded documents, and application data.'}
          </p>
        </div>

        <Button
          type="button"
          variant="danger"
          leftIcon={<Trash2 className="h-4 w-4" />}
          onClick={() => {
            setDeleteError(null);
            setDeleteModalOpen(true);
          }}
        >
          {language === 'hi' ? 'मेरा खाता हटाएँ' : 'Delete Account'}
        </Button>
      </Card>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          if (!isDeletingAccount) {
            setDeleteModalOpen(false);
          }
        }}
        title={language === 'hi' ? 'खाता स्थायी रूप से हटाएँ?' : 'Confirm Permanent Account Deletion'}
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-secondary">
            {language === 'hi'
              ? 'यह क्रिया पूर्ववत नहीं की जा सकती। आपका खाता और सभी अपलोड किए गए दस्तावेज़ स्थायी रूप से हटा दिए जाएंगे।'
              : 'This action cannot be undone. Your CareNest account, profile, family members, and all uploaded documents will be permanently deleted.'}
          </p>
          {deleteError && <Alert variant="danger">{deleteError}</Alert>}
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              disabled={isDeletingAccount}
              onClick={() => setDeleteModalOpen(false)}
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button
              type="button"
              variant="danger"
              isLoading={isDeletingAccount}
              onClick={() => void handleConfirmDeleteAccount()}
            >
              {language === 'hi' ? 'हाँ, खाता हटाएँ' : 'Yes, Delete Permanently'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
