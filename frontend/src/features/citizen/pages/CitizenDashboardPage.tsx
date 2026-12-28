import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Building2,
  Clock,
  CreditCard,
  FileText,
  FolderClock,
  HeartHandshake,
  Info,
  MapPin,
  Settings,
  ShieldAlert,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Grid,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { CITIZEN_COPY, type CitizenModuleKey } from '../data/citizenCopy';
import {
  calculateProfileCompletion,
  useCitizenDemoStore,
} from '../data/citizenDemoState';
import {
  computeRemainingVerificationDays,
  formatTimestamp,
} from '../data/citizenVerification';
import { CITIZEN_VERIFICATION_COPY } from '../data/citizenVerificationCopy';
import { INDIAN_STATES } from '@/features/authentication';
import { HospitalCard } from '@/features/hospitals/components/HospitalCard';
import {
  extractHospitalRecords,
  normalizeHospitalApiRecord,
} from '@/features/hospitals/data/hospitalApiAdapter';
import type { Hospital } from '@/features/hospitals/data/hospitalModel';
import { usePreferredHospitals } from '@/features/hospitals/data/usePreferredHospitals';
import { catalogApi } from '@/services/api';

const MODULE_ICONS: Record<CitizenModuleKey, typeof User> = {
  profile: User,
  family: Users,
  documents: FileText,
  verification: ShieldCheck,
  settings: Settings,
};

const UPCOMING_MODULE_KEYS: readonly CitizenModuleKey[] = [
  'profile',
  'family',
  'documents',
  'verification',
  'settings',
];

/**
 * Module C1 — Citizen Dashboard Overview ("/dashboard").
 * Phase 3.3 scope: personalized greeting, verification/payment/30-day workflow info cards,
 * quick navigation to Phase 3.x placeholders, next-step guidance, and clear demo notices.
 */
export function CitizenDashboardPage() {
  const { language } = useLanguage();
  const copy = CITIZEN_COPY[language];
  const overview = copy.overview;
  const verificationCopy = CITIZEN_VERIFICATION_COPY[language];
  const { profile, familyMembers, documents, verification } = useCitizenDemoStore();

  useDocumentTitle(overview.pageTitle);

  const displayName = profile.isFallbackSession ? copy.fallbackName : profile.fullName;
  const completion = calculateProfileCompletion(profile);

  const { resolvedState, resolvedDistrict } = useMemo(() => {
    const matchedState = INDIAN_STATES.find(
      (s) =>
        s.code === profile.stateCode ||
        s.labelEn.toLowerCase() === profile.stateLabel.trim().toLowerCase(),
    );
    const stateName = profile.stateLabel.trim() || matchedState?.labelEn || '';
    const matchedDistrict = matchedState?.districts.find(
      (d) =>
        d.code === profile.districtCode ||
        d.labelEn.toLowerCase() === profile.districtLabel.trim().toLowerCase(),
    );
    const districtName = profile.districtLabel.trim() || matchedDistrict?.labelEn || '';
    return { resolvedState: stateName, resolvedDistrict: districtName };
  }, [profile.stateCode, profile.stateLabel, profile.districtCode, profile.districtLabel]);

  const locationKey = `${resolvedState}|${resolvedDistrict}`;
  const [nearbyState, setNearbyState] = useState<{
    key: string;
    hospitals: Hospital[];
    matchedLevel: 'district' | 'state' | null;
  }>({ key: '', hospitals: [], matchedLevel: null });

  useEffect(() => {
    if (!resolvedState) {
      return;
    }
    let cancelled = false;

    async function loadNearbyHospitals(): Promise<void> {
      try {
        if (resolvedDistrict) {
          const districtRes = await catalogApi.getHospitals({
            state: resolvedState,
            district: resolvedDistrict,
            limit: 6,
          });
          const districtRecords = districtRes.success
            ? extractHospitalRecords(districtRes.data).map(normalizeHospitalApiRecord)
            : [];
          if (!cancelled && districtRecords.length > 0) {
            setNearbyState({
              key: locationKey,
              hospitals: districtRecords.slice(0, 6),
              matchedLevel: 'district',
            });
            return;
          }
        }

        const stateRes = await catalogApi.getHospitals({
          state: resolvedState,
          limit: 6,
        });
        const stateRecords = stateRes.success
          ? extractHospitalRecords(stateRes.data).map(normalizeHospitalApiRecord)
          : [];
        if (!cancelled) {
          setNearbyState({
            key: locationKey,
            hospitals: stateRecords.slice(0, 6),
            matchedLevel: stateRecords.length > 0 ? 'state' : null,
          });
        }
      } catch {
        if (!cancelled) {
          setNearbyState({ key: locationKey, hospitals: [], matchedLevel: null });
        }
      }
    }

    void loadNearbyHospitals();
    return () => {
      cancelled = true;
    };
  }, [locationKey, resolvedState, resolvedDistrict]);

  const isLoadingNearby = Boolean(resolvedState) && nearbyState.key !== locationKey;
  const nearbyHospitals = useMemo(
    () => (nearbyState.key === locationKey ? nearbyState.hospitals : []),
    [nearbyState, locationKey],
  );
  const { isHospitalSaved, togglePreferredHospital } = usePreferredHospitals(nearbyHospitals);

  const nearbySearchHref = useMemo(() => {
    const sp = new URLSearchParams();
    if (resolvedState) sp.set('state', resolvedState);
    if (resolvedDistrict) sp.set('district', resolvedDistrict);
    const qs = sp.toString();
    return qs ? `/dashboard/hospitals?${qs}` : '/dashboard/hospitals';
  }, [resolvedState, resolvedDistrict]);
  const isPaymentSuccessful =
    verification.paymentStatus === 'payment_successful' &&
    Boolean(verification.paidAtIso) &&
    Boolean(verification.deadlineIso);
  const remainingDays =
    isPaymentSuccessful && verification.deadlineIso
      ? computeRemainingVerificationDays(verification.deadlineIso)
      : null;

  const verificationBadgeVariant =
    verification.paymentStatus === 'payment_successful'
      ? 'success'
      : verification.paymentStatus === 'payment_pending'
        ? 'warning'
        : verification.paymentStatus === 'payment_failed'
          ? 'danger'
          : 'neutral';

  const verificationStatusLabel = verificationCopy.common.statuses[verification.paymentStatus];

  const moduleStatusBadges: Record<CitizenModuleKey, string> = {
    profile: `${completion.percentage}%`,
    family:
      language === 'hi'
        ? `${familyMembers.length + 1} सदस्य`
        : `${familyMembers.length + 1} Member${familyMembers.length === 0 ? '' : 's'}`,
    documents:
      language === 'hi'
        ? `${documents.length} फ़ाइलें`
        : `${documents.length} File${documents.length === 1 ? '' : 's'}`,
    verification: verificationStatusLabel,
    settings: copy.modeBadge,
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <Section
        eyebrow={overview.eyebrow}
        title={overview.welcomeHeading(displayName)}
        headingLevel="h1"
        description={overview.welcomeSubtitle}
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info" icon={<Info className="h-3.5 w-3.5" />}>
            {copy.modeBadge}
          </Badge>
          <Badge variant="neutral">
            <span className="font-mono tabular-nums">{profile.maskedMobile}</span>
          </Badge>
          {profile.districtLabel && profile.stateLabel && (
            <Badge variant="brand">
              {profile.districtLabel}, {profile.stateLabel}
            </Badge>
          )}
        </div>
      </Section>

      <Alert variant="info" title={overview.noticeTitle}>
        {overview.noticeBody}
      </Alert>

      {profile.isFallbackSession && (
        <Alert variant="warning" title={overview.fallbackBannerTitle}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{overview.fallbackBannerBody}</span>
            <Link
              to={ROUTES.auth.register}
              className="inline-flex min-h-11 shrink-0 items-center gap-1 font-semibold text-brand-800 underline underline-offset-4 hover:text-brand-900"
            >
              <span>{overview.fallbackRegisterLink}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Alert>
      )}

      {/* Status & Workflow Information Cards */}
      <Grid cols={1} mdCols={2} lgCols={3} gap="md">
        <Card
          as="article"
          padding="md"
          className="flex flex-col justify-between gap-4 border-border-strong border-t-4 border-t-brand-700"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant={verificationBadgeVariant} size="sm">
                {verificationStatusLabel}
              </Badge>
            </div>
            <CardHeader>
              <CardTitle as="h2">{overview.cards.verificationTitle}</CardTitle>
              <CardDescription>
                {isPaymentSuccessful
                  ? verificationCopy.overview.timelineNoGuarantee
                  : overview.cards.verificationSummary}
              </CardDescription>
            </CardHeader>
          </div>
          <p className="border-t border-border-subtle pt-3 text-xs leading-relaxed text-ink-muted">
            {overview.cards.verificationFootnote}
          </p>
        </Card>

        <Card
          as="article"
          padding="md"
          className="flex flex-col justify-between gap-4 border-border-strong border-t-4 border-t-brand-700"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-secondary-200 bg-secondary-50 text-secondary-700">
                <CreditCard className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant={verificationBadgeVariant} size="sm">
                {verificationStatusLabel}
              </Badge>
            </div>
            <CardHeader>
              <CardTitle as="h2">{overview.cards.paymentTitle}</CardTitle>
              <CardDescription>
                {isPaymentSuccessful && verification.receiptReference
                  ? `${verificationCopy.common.feeAmount} ${verificationCopy.common.feeCurrency} · ${verification.receiptReference}`
                  : overview.cards.paymentSummary}
              </CardDescription>
            </CardHeader>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-xs leading-relaxed text-ink-muted">
            <Link
              to={
                isPaymentSuccessful
                  ? '/dashboard/verification/receipt'
                  : '/dashboard/verification'
              }
              className="inline-flex items-center gap-1 font-semibold text-brand-700 underline-offset-4 hover:underline"
            >
              <span>
                {isPaymentSuccessful
                  ? verificationCopy.overview.viewReceiptButton
                  : overview.cards.paymentFootnote}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
            {isPaymentSuccessful && (
              <Link
                to="/dashboard/insurance-card"
                className="inline-flex items-center gap-1 font-semibold text-emerald-700 underline-offset-4 hover:underline"
              >
                <span>
                  {language === 'hi' ? '₹5 लाख बीमा कार्ड' : '₹5L Insurance Card'}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            )}
          </div>
        </Card>

        <Card
          as="article"
          padding="md"
          className="flex flex-col justify-between gap-4 border-border-strong border-t-4 border-t-brand-700 md:col-span-2 lg:col-span-1"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-status-info-border bg-status-info-bg text-status-info-accent">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant={isPaymentSuccessful ? 'brand' : 'info'} size="sm">
                {isPaymentSuccessful && remainingDays !== null
                  ? verificationCopy.overview.remainingDaysLabel(remainingDays)
                  : overview.cards.windowBadge}
              </Badge>
            </div>
            <CardHeader>
              <CardTitle as="h2">{overview.cards.windowTitle}</CardTitle>
              <CardDescription>
                {isPaymentSuccessful && verification.deadlineIso
                  ? `${verificationCopy.overview.deadlineLabel}: ${formatTimestamp(verification.deadlineIso, language)}`
                  : overview.cards.windowSummary}
              </CardDescription>
            </CardHeader>
          </div>
          <p className="border-t border-border-subtle pt-3 text-xs leading-relaxed text-ink-muted">
            {overview.cards.windowFootnote}
          </p>
        </Card>
      </Grid>

      {/* Primary Healthcare Services */}
      <Section
        title={language === 'hi' ? 'नागरिक स्वास्थ्य सेवाएं' : 'Healthcare Services & Programs'}
        description={
          language === 'hi'
            ? 'योजनाओं के लिए आवेदन करें, अस्पताल खोजें और अपनी आवेदन स्थिति ट्रैक करें।'
            : 'Explore approved schemes, locate network hospitals, and track your applications.'
        }
        spacing="none"
      >
        <Grid cols={1} smCols={2} lgCols={3} gap="md">
          <Card
            as="article"
            padding="md"
            className="flex flex-col justify-between gap-4 border-brand-300 bg-brand-50/30 transition-all hover:border-brand-500 hover:shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-200 bg-brand-100 text-brand-800">
                  <FolderClock className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="brand" size="sm">
                  {language === 'hi' ? 'आवेदन स्थिति' : 'Active Status'}
                </Badge>
              </div>
              <CardHeader>
                <CardTitle as="h3">
                  {language === 'hi' ? 'मेरे आवेदन' : 'My Applications'}
                </CardTitle>
                <CardDescription>
                  {language === 'hi'
                    ? 'अपने स्वास्थ्य योजना आवेदनों की प्रगति, रेफरेंस ID और अधिकारी टिप्पणियां देखें।'
                    : 'Track submitted scheme applications, review progress, and view administrative updates.'}
                </CardDescription>
              </CardHeader>
            </div>
            <CardFooter className="border-t border-brand-100 pt-3">
              <Link
                to="/dashboard/applications"
                className="inline-flex min-h-11 w-full items-center justify-between rounded-lg bg-brand-700 px-3.5 text-sm font-semibold text-ink-inverse transition-colors duration-150 hover:bg-brand-800"
              >
                <span>{language === 'hi' ? 'आवेदन देखें' : 'View Applications'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </CardFooter>
          </Card>

          <Card
            as="article"
            padding="md"
            className="flex flex-col justify-between gap-4 border-border-strong transition-all hover:border-brand-400 hover:shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-surface-subtle text-brand-700">
                  <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="success" size="sm">
                  {language === 'hi' ? 'सत्यापित योजनाएं' : 'Owner Approved'}
                </Badge>
              </div>
              <CardHeader>
                <CardTitle as="h3">
                  {language === 'hi' ? 'स्वास्थ्य योजनाएं' : 'Health Schemes'}
                </CardTitle>
                <CardDescription>
                  {language === 'hi'
                    ? 'सरकारी स्वास्थ्य योजनाएं, पात्रता नियम और वित्तीय सहायता विवरण देखें।'
                    : 'Explore government-approved health schemes, benefits caps, and eligibility criteria.'}
                </CardDescription>
              </CardHeader>
            </div>
            <CardFooter className="border-t border-border-subtle pt-3">
              <Link
                to="/dashboard/schemes"
                className="inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
              >
                <span>{language === 'hi' ? 'योजनाएं खोजें' : 'Explore Schemes'}</span>
                <ArrowRight className="h-4 w-4 text-brand-700" aria-hidden="true" />
              </Link>
            </CardFooter>
          </Card>

          <Card
            as="article"
            padding="md"
            className="flex flex-col justify-between gap-4 border-border-strong transition-all hover:border-brand-400 hover:shadow-sm sm:col-span-2 lg:col-span-1"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-surface-subtle text-brand-700">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="info" size="sm">
                  35,700+
                </Badge>
              </div>
              <CardHeader>
                <CardTitle as="h3">
                  {language === 'hi' ? 'अस्पताल खोजें' : 'Find Hospitals'}
                </CardTitle>
                <CardDescription>
                  {language === 'hi'
                    ? 'पूरे भारत में अपने जिले और पिन कोड के सत्यापित नेटवर्क अस्पताल खोजें।'
                    : 'Locate genuine verified network hospitals nationwide by state, district, or PIN.'}
                </CardDescription>
              </CardHeader>
            </div>
            <CardFooter className="border-t border-border-subtle pt-3">
              <Link
                to="/dashboard/hospitals"
                className="inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
              >
                <span>{language === 'hi' ? 'अस्पताल खोजें' : 'Search Hospitals'}</span>
                <ArrowRight className="h-4 w-4 text-brand-700" aria-hidden="true" />
              </Link>
            </CardFooter>
          </Card>
        </Grid>
      </Section>

      {/* Location-Based Recommended Hospitals */}
      <Section
        title={
          language === 'hi'
            ? 'आपके स्थान के आधार पर अनुशंसित अस्पताल'
            : 'Recommended Hospitals Near You'
        }
        description={
          resolvedState
            ? language === 'hi'
              ? `${resolvedDistrict ? `${resolvedDistrict}, ` : ''}${resolvedState} के आधार पर सत्यापित अस्पताल।`
              : `Verified hospitals recommended for ${resolvedDistrict ? `${resolvedDistrict}, ` : ''}${resolvedState}.`
            : language === 'hi'
              ? 'अपने आस-पास के सत्यापित अस्पताल देखने के लिए अपनी प्रोफ़ाइल में राज्य और जिला चुनें।'
              : 'Select your State and District in your profile to see verified hospitals near your location.'
        }
        actions={
          <Link
            to={nearbySearchHref}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-brand-700 hover:bg-surface-subtle"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>
              {language === 'hi' ? 'सभी अस्पताल देखें' : 'View All Nearby'}
            </span>
          </Link>
        }
        spacing="none"
      >
        {!resolvedState ? (
          <Alert
            variant="info"
            title={
              language === 'hi'
                ? 'स्थान जानकारी अधूरी है'
                : 'Location Not Set Yet'
            }
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span>
                {language === 'hi'
                  ? 'अपने जिले के नज़दीकी सत्यापित अस्पताल सुझाव देखने के लिए कृपया अपना राज्य और जिला अपडेट करें।'
                  : 'Please update your State and District in your profile to receive location-based hospital recommendations.'}
              </span>
              <Link
                to="/dashboard/profile/edit"
                className="inline-flex min-h-10 shrink-0 items-center gap-1 font-semibold text-brand-800 underline underline-offset-4 hover:text-brand-900"
              >
                <span>{language === 'hi' ? 'प्रोफ़ाइल अपडेट करें' : 'Update Profile'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Alert>
        ) : isLoadingNearby ? (
          <Card padding="md" className="text-sm text-ink-secondary">
            {language === 'hi'
              ? 'आपके स्थान के नज़दीकी सत्यापित अस्पताल खोजे जा रहे हैं...'
              : 'Finding verified hospitals near your location...'}
          </Card>
        ) : nearbyHospitals.length === 0 ? (
          <Alert
            variant="info"
            title={
              language === 'hi'
                ? 'इस स्थान के लिए कोई सीधा मिलान नहीं मिला'
                : 'No Direct Location Matches Found'
            }
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span>
                {language === 'hi'
                  ? 'आप पिन कोड या पूरे भारत की डायरेक्टरी में नज़दीकी सत्यापित अस्पताल खोज सकते हैं।'
                  : 'You can search across all verified hospitals nationwide by PIN code or nearby districts.'}
              </span>
              <Link
                to="/dashboard/hospitals"
                className="inline-flex min-h-10 shrink-0 items-center gap-1 font-semibold text-brand-800 underline underline-offset-4 hover:text-brand-900"
              >
                <span>{language === 'hi' ? 'अस्पताल डायरेक्टरी खोलें' : 'Open Hospital Finder'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Alert>
        ) : (
          <div className="space-y-3">
            {nearbyState.matchedLevel === 'state' && resolvedDistrict && (
              <p className="text-xs text-ink-muted">
                {language === 'hi'
                  ? `${resolvedDistrict} में कोई सीधा मिलान न मिलने पर ${resolvedState} के सत्यापित अस्पताल दिखाए जा रहे हैं।`
                  : `Showing verified hospitals in ${resolvedState} as no exact match was found in ${resolvedDistrict}.`}
              </p>
            )}
            <Grid cols={1} mdCols={2} lgCols={3} gap="md">
              {nearbyHospitals.map((hospital) => (
                <HospitalCard
                  key={hospital.id}
                  hospital={hospital}
                  isSaved={isHospitalSaved(hospital.id)}
                  onTogglePreferred={togglePreferredHospital}
                  detailsPathPrefix="/dashboard/hospitals"
                />
              ))}
            </Grid>
          </div>
        )}
      </Section>

      {/* Quick Navigation to Citizen Modules */}
      <Section
        title={overview.quickLinksHeading}
        description={overview.quickLinksDescription}
        spacing="none"
      >
        <Grid cols={1} smCols={2} lgCols={3} gap="md">
          {UPCOMING_MODULE_KEYS.map((moduleKey) => {
            const mod = copy.modules[moduleKey];
            const Icon = MODULE_ICONS[moduleKey];

            return (
              <Card
                key={mod.key}
                as="article"
                padding="md"
                className="flex flex-col justify-between gap-4 border-border-strong transition-colors duration-150 hover:border-brand-400"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <Badge variant="neutral" size="sm">
                      {moduleStatusBadges[moduleKey]}
                    </Badge>
                  </div>
                  <CardHeader>
                    <CardTitle as="h3">{mod.title}</CardTitle>
                    <CardDescription>{mod.shortDescription}</CardDescription>
                  </CardHeader>
                </div>

                <CardFooter className="border-t border-border-subtle pt-3">
                  <Link
                    to={mod.routePath}
                    className="inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-border-strong bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle"
                  >
                    <span>{overview.openPlaceholderLabel}</span>
                    <ArrowRight className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </Grid>
      </Section>

      {/* Next-Step Guidance */}
      <Section
        title={overview.nextStepsHeading}
        description={overview.nextStepsDescription}
        surface="card"
        spacing="md"
      >
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {overview.nextSteps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-lg border border-border-strong bg-surface-subtle p-4"
            >
              <span className="inline-flex h-6 items-center rounded bg-brand-700 px-2 font-mono text-xs font-semibold text-ink-inverse">
                0{index + 1}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-ink-primary">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{step.detail}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Alert variant="warning" title={overview.coverageBoundaryTitle}>
        <span className="inline-flex items-start gap-1.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{overview.coverageBoundaryBody}</span>
        </span>
      </Alert>
    </div>
  );
}
