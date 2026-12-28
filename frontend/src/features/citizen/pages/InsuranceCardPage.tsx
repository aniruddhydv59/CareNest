import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft,
  Building2,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  MapPin,
  Printer,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  EmptyState,
  LoadingState,
  Section,
} from '@/components';
import { QrCodeImage } from '@/components/ui/QrCodeImage';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { catalogApi, type HospitalItem } from '@/services/api/catalogApi';
import { citizenApi, type CitizenInsuranceCardData } from '@/services/api/citizenApi';
import { downloadInsuranceCardPdf } from '@/utils/pdfExport';

function formatDate(iso: string | Date | null | undefined, language: SupportedLanguage): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(parsed);
}

/**
 * Printable ₹5 Lakh Free Health Insurance Card & Proof Page (`/dashboard/insurance-card`).
 * Displays persistent SBY-5L Insurance ID, 2-year validity, policyholder details,
 * and covered family members with print-ready A4/card formatting.
 */
export function InsuranceCardPage() {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  useDocumentTitle(
    isHi ? '₹5 लाख बीमा कार्ड और प्रमाण' : '₹5 Lakh Insurance Card & Proof',
  );

  const [cardData, setCardData] = useState<CitizenInsuranceCardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [nearbyHospitals, setNearbyHospitals] = useState<HospitalItem[]>([]);
  const [copiedId, setCopiedId] = useState(false);

  function handleCopyInsuranceId(): void {
    if (!cardData?.insuranceCardId || !navigator.clipboard) return;
    void navigator.clipboard.writeText(cardData.insuranceCardId).then(() => {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    });
  }

  useEffect(() => {
    let cancelled = false;
    citizenApi
      .getInsuranceCard()
      .then((res) => {
        if (!cancelled && res.success && res.data?.insuranceCardId) {
          setCardData(res.data);
          setLoadError(null);
        } else if (!cancelled) {
          setLoadError(res.error || null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(
            isHi
              ? 'बीमा कार्ड अभी उपलब्ध नहीं है।'
              : 'Insurance Card is not available yet.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isHi]);

  useEffect(() => {
    if (!cardData) return;
    let cancelled = false;
    catalogApi
      .getHospitals({
        state: cardData.holder.state || undefined,
        district: cardData.holder.district || undefined,
        limit: 3,
      })
      .then((res) => {
        if (!cancelled && res.success && res.data?.records) {
          setNearbyHospitals(res.data.records.slice(0, 3));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [cardData]);

  if (isLoading) {
    return (
      <LoadingState
        title={isHi ? '₹5 लाख बीमा कार्ड लोड हो रहा है…' : 'Loading ₹5 Lakh Insurance Card…'}
      />
    );
  }

  if (!cardData) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: isHi ? 'डैशबोर्ड' : 'Dashboard', to: ROUTES.citizen.dashboard },
            { label: isHi ? 'सदस्य सत्यापन' : 'Verification', to: '/dashboard/verification' },
            { label: isHi ? '₹5 लाख बीमा कार्ड' : '₹5 Lakh Insurance Card' },
          ]}
        />
        <h1 className="sr-only">
          {isHi ? '₹5 लाख बीमा कार्ड उपलब्ध नहीं है' : 'Insurance Card Not Available Yet'}
        </h1>
        <EmptyState
          icon={<CreditCard className="h-8 w-8 text-brand-700" />}
          title={
            isHi
              ? '₹5 लाख बीमा कार्ड अभी अनलॉक नहीं हुआ है'
              : '₹5 Lakh Insurance Card Not Unlocked Yet'
          }
          description={
            loadError ||
            (isHi
              ? 'अपना ₹5,00,000 मुफ्त स्वास्थ्य बीमा कार्ड और यूनिक बीमा आईडी प्राप्त करने के लिए कृपया ₹50/सदस्य सत्यापन भुगतान पूरा करें।'
              : 'Complete your ₹50/member profile verification payment to generate your unique Insurance ID and printable ₹5,00,000 Health Insurance Card.')
          }
          action={
            <Link
              to="/dashboard/verification"
              className="inline-flex min-h-11 items-center rounded-lg bg-brand-700 px-5 text-sm font-semibold text-ink-inverse hover:bg-brand-800"
            >
              {isHi ? 'सत्यापन और भुगतान पर जाएँ' : 'Go to Verification & Payment'}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <Breadcrumb
          items={[
            { label: isHi ? 'डैशबोर्ड' : 'Dashboard', to: ROUTES.citizen.dashboard },
            { label: isHi ? 'सदस्य सत्यापन' : 'Verification', to: '/dashboard/verification' },
            { label: isHi ? '₹5 लाख बीमा कार्ड' : '₹5 Lakh Insurance Card' },
          ]}
        />
      </div>

      <Section
        eyebrow={isHi ? 'नागरिक बीमा प्रमाण' : 'Citizen Insurance Proof'}
        title={isHi ? '₹5 लाख स्वास्थ्य बीमा कार्ड' : '₹5 Lakh Health Insurance Card'}
        headingLevel="h1"
        description={
          isHi
            ? 'यह आपका आधिकारिक ₹5,00,000 मुफ्त स्वास्थ्य बीमा प्रमाण पत्र और आईडी कार्ड है। आप इसे प्रिंट या PDF के रूप में सेव कर सकते हैं।'
            : 'Your official ₹5,00,000 Free Health Insurance Certificate & ID Card. Print or save as PDF for your records.'
        }
        actions={
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button
              variant="outline"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={() => downloadInsuranceCardPdf(cardData, qrDataUrl)}
            >
              {isHi ? 'PDF डाउनलोड करें' : 'Download PDF'}
            </Button>
            <Button
              variant="primary"
              leftIcon={<Printer className="h-4 w-4" />}
              onClick={() => window.print()}
            >
              {isHi ? 'बीमा कार्ड / प्रमाण प्रिंट करें' : 'Print Insurance Card / Proof'}
            </Button>
          </div>
        }
        surface="card"
        spacing="lg"
      >
        {/* Printable Official-Style Insurance Card Container */}
        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border-2 border-[#0B1F3A] bg-white shadow-md print:max-w-none print:shadow-none">
          {/* Top Tricolor Accent Bar */}
          <div className="flex h-2 w-full">
            <div className="flex-1 bg-[#FF9933]" />
            <div className="flex-1 bg-white" />
            <div className="flex-1 bg-[#138808]" />
          </div>

          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0B1F3A] px-6 py-5 text-white">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-300/60 bg-white/10 text-amber-300">
                <ShieldCheck className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
                  {isHi ? 'स्वस्थ भारत योजना' : 'SWASTH BHARAT YOJNA'}
                </p>
                <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                  {isHi
                    ? '₹5,00,000 स्वास्थ्य बीमा कार्ड'
                    : '₹5,00,000 Health Insurance Card'}
                </h2>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/60 px-4 py-2 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                {isHi ? 'बीमा आईडी (INSURANCE ID)' : 'INSURANCE ID'}
              </p>
              <div className="mt-0.5 flex items-center justify-end gap-2">
                <p className="font-mono text-base font-bold tracking-wider text-white sm:text-lg">
                  {cardData.insuranceCardId}
                </p>
                <button
                  type="button"
                  onClick={handleCopyInsuranceId}
                  title={isHi ? 'आईडी कॉपी करें' : 'Copy Insurance ID'}
                  className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-white/20 print:hidden"
                >
                  {copiedId ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                      <span>{isHi ? 'कॉपी' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>{isHi ? 'कॉपी' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Plan & Coverage Highlight Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-3.5">
            <div className="flex items-center gap-2">
              <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                {isHi ? 'सक्रिय कवरेज · ₹5,00,000' : 'ACTIVE COVERAGE · ₹5,00,000'}
              </Badge>
              <span className="text-xs font-semibold text-slate-700">
                {isHi
                  ? '2 वर्ष के लिए मुफ्त बीमा प्लान'
                  : '5 Lakh Free Insurance Plan (2 Years)'}
              </span>
            </div>
            <p className="text-xs font-medium text-emerald-700">
              {isHi
                ? '2 वर्ष बाद बिना किसी शुल्क के नवीनीकरण योग्य'
                : cardData.renewalNote}
            </p>
          </div>

          {/* Card Body: Policyholder & Validity */}
          <div className="space-y-6 p-6 text-slate-900">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'कार्डधारक का नाम' : 'Primary Cardholder'}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {cardData.holder.fullName}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'पंजीकृत मोबाइल' : 'Registered Mobile'}
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                  {cardData.holder.mobileNumber || '—'}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'जिला और राज्य' : 'District & State'}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {[cardData.holder.district, cardData.holder.state].filter(Boolean).join(', ') ||
                    '—'}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'जारी करने की तिथि' : 'Issue Date'}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {formatDate(cardData.issuedAt, language)}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'वैधता समाप्त (2 वर्ष)' : 'Valid Until (2 Years)'}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                  <CalendarCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{formatDate(cardData.validUntil, language)}</span>
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'कवर किए गए सदस्य' : 'Covered Members'}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Users className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <span>
                    {cardData.coveredMembersCount} / {cardData.totalMembersCount}{' '}
                    {isHi ? 'सदस्य' : 'Members'}
                  </span>
                </p>
              </div>
            </div>

            {/* Family Members Covered Table */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {isHi ? 'पंजीकृत परिवार के सदस्य' : 'Registered Family Members'}
              </h3>
              {cardData.familyMembers.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                  {isHi
                    ? 'केवल प्राथमिक कार्डधारक पंजीकृत हैं। आप "परिवार के सदस्य" अनुभाग से और सदस्य जोड़ सकते हैं।'
                    : 'Primary cardholder covered. You can add additional family members from the Family Members section.'}
                </p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-[11px] uppercase tracking-wide text-slate-600">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">{isHi ? 'नाम' : 'Member Name'}</th>
                        <th className="px-3 py-2">{isHi ? 'संबंध' : 'Relationship'}</th>
                        <th className="px-3 py-2">{isHi ? 'लिंग' : 'Gender'}</th>
                        <th className="px-3 py-2">{isHi ? 'जन्म तिथि' : 'Date of Birth'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {cardData.familyMembers.map((member, index) => (
                        <tr key={member.id || `${member.fullName}-${index}`}>
                          <td className="px-3 py-2 font-mono text-slate-500">{index + 1}</td>
                          <td className="px-3 py-2 font-semibold text-slate-900">
                            {member.fullName}
                          </td>
                          <td className="px-3 py-2 capitalize text-slate-700">
                            {member.relationship || '—'}
                          </td>
                          <td className="px-3 py-2 capitalize text-slate-700">
                            {member.gender || '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-700">
                            {formatDate(member.dateOfBirth, language)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer Proof, QR Verification & Receipt Reference */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4 text-xs text-slate-600">
              <div>
                <p>
                  <span className="font-semibold text-slate-800">
                    {isHi ? 'भुगतान रसीद संदर्भ:' : 'Verification Receipt Ref:'}
                  </span>{' '}
                  <span className="font-mono">{cardData.receiptNumber || '—'}</span>
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {isHi
                    ? 'स्वस्थ भारत योजना (swasthbharatyojna.com) द्वारा जारी डिजिटल बीमा प्रमाण।'
                    : 'Digitally generated insurance proof by Swasth Bharat Yojna (swasthbharatyojna.com).'}
                </p>
                <p className="mt-1 font-mono text-[11px] font-semibold text-brand-800">
                  {isHi ? 'सत्यापन आईडी:' : 'VERIFIED ID:'} {cardData.insuranceCardId}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right text-[10px] text-slate-500">
                  <p className="font-semibold uppercase text-slate-700">
                    {isHi ? 'स्कैन करके सत्यापित करें' : 'Scan to Verify'}
                  </p>
                  <p>swasthbharatyojna.com/verify-id</p>
                </div>
                <QrCodeImage
                  value={`https://www.swasthbharatyojna.com/verify-id?id=${encodeURIComponent(cardData.insuranceCardId)}`}
                  size={76}
                  alt={`QR Code for ${cardData.insuranceCardId}`}
                  onReady={setQrDataUrl}
                />
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Nearby Verified Hospitals Shortcut */}
      {nearbyHospitals.length > 0 && (
        <Section
          title={isHi ? 'आपके जिले के नज़दीकी सत्यापित अस्पताल' : 'Nearby Verified Hospitals in Your District'}
          description={
            isHi
              ? 'अपने क्षेत्र के सत्यापित नेटवर्क अस्पतालों की त्वरित सूची।'
              : 'Quick view of verified network hospitals near your registered district.'
          }
          headingLevel="h2"
          surface="card"
          spacing="md"
          className="print:hidden"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {nearbyHospitals.map((hospital) => (
              <Card key={hospital.id || hospital._id} padding="md" className="border border-border-default">
                <div className="flex items-start gap-2">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink-primary">{hospital.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-secondary">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {hospital.district}, {hospital.state}
                      </span>
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-3">
            <Link
              to="/hospitals"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
            >
              {isHi ? 'सभी 35,700+ अस्पताल देखें →' : 'Search All 35,700+ Hospitals →'}
            </Link>
          </div>
        </Section>
      )}

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Link
          to={ROUTES.citizen.dashboard}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{isHi ? 'डैशबोर्ड पर वापस जाएँ' : 'Back to Dashboard'}</span>
        </Link>
        <Link
          to="/dashboard/verification/receipt"
          className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
        >
          {isHi ? '₹50 भुगतान रसीद देखें' : 'View ₹50 Payment Receipt'}
        </Link>
      </div>
    </div>
  );
}
