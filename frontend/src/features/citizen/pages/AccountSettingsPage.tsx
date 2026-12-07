import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe,
  LogOut,
  ShieldCheck,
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
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { maskIndianMobile } from '@/features/authentication';
import { useDocumentTitle } from '@/hooks';
import { citizenApi, type CitizenProfileData } from '@/services/api';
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

  const [liveProfile, setLiveProfile] = useState<CitizenProfileData | null>(null);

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
    return () => {
      active = false;
    };
  }, []);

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
    </div>
  );
}
