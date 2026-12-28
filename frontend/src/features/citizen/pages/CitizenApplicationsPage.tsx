import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { citizenApi, catalogApi } from '@/services/api';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Plus,
  Printer,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  Grid,
  Input,
  LoadingState,
  Modal,
  Section,
  Select,
} from '@/components';
import { useLanguage } from '@/context';
import { getOwnerApprovedSchemes } from '@/data';
import { useDocumentTitle } from '@/hooks';
import { useCitizenDemoStore } from '../data/citizenDemoState';

interface CitizenApplicationItem {
  readonly id: string;
  readonly referenceId: string;
  readonly schemeId: string;
  readonly schemeName: string;
  readonly schemeNameHi: string;
  readonly beneficiaryName: string;
  readonly relationship: string;
  readonly relationshipHi: string;
  readonly district: string;
  readonly state: string;
  readonly submittedAtIso: string;
  readonly status:
    | 'under_review'
    | 'additional_documents_required'
    | 'documents_resubmitted'
    | 'approved'
    | 'rejected'
    | 'submitted';
  readonly officerRemark: string;
  readonly officerRemarkHi: string;
  readonly additionalDocInstruction?: string;
}

interface SchemeOptionItem {
  readonly slug: string;
  readonly name: string;
}

export function CitizenApplicationsPage() {
  const { language } = useLanguage();
  const { profile, familyMembers, documents, verification } = useCitizenDemoStore();
  const location = useLocation();
  const isHi = language === 'hi';
  const isPaymentComplete = verification.paymentStatus === 'payment_successful';

  useDocumentTitle(isHi ? 'मेरे आवेदन — Swasth Bharat Yojna नागरिक पोर्टल' : 'My Applications — Swasth Bharat Yojna Citizen Portal');

  const navState =
    location.state && typeof location.state === 'object'
      ? (location.state as { schemeId?: string; schemeName?: string })
      : {};

  const [activeFilter, setActiveFilter] = useState<
    'all' | 'submitted' | 'under_review' | 'additional_documents_required' | 'approved' | 'rejected'
  >('all');
  const [isLoadingApps, setIsLoadingApps] = useState(true);
  const [liveApplications, setLiveApplications] = useState<CitizenApplicationItem[]>([]);
  const [schemeOptions, setSchemeOptions] = useState<SchemeOptionItem[]>(() =>
    getOwnerApprovedSchemes().map((s) => ({ slug: s.id, name: s.name })),
  );

  // New Application Modal state
  const [applyModalOpen, setApplyModalOpen] = useState(() => Boolean(navState.schemeId) && isPaymentComplete);
  const [selectedSchemeId, setSelectedSchemeId] = useState(() => navState.schemeId || '');
  const [draftBeneficiaryName, setDraftBeneficiaryName] = useState<string | null>(null);
  const beneficiaryName =
    draftBeneficiaryName ?? (profile.isFallbackSession ? '' : profile.fullName);
  const setBeneficiaryName = setDraftBeneficiaryName;
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccessRef, setSubmitSuccessRef] = useState<string | null>(null);
  const [resubmitDocMap, setResubmitDocMap] = useState<Record<string, string>>({});
  const [resubmittingId, setResubmittingId] = useState<string | null>(null);

  const loadApplications = useCallback(() => {
    return citizenApi
      .getApplications()
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          const mapped: CitizenApplicationItem[] = res.data.map((app) => ({
            id: app._id || app.referenceId,
            referenceId: app.referenceId,
            schemeId: app.schemeId,
            schemeName: app.schemeName,
            schemeNameHi: app.schemeName,
            beneficiaryName: app.citizenName,
            relationship: 'Self',
            relationshipHi: 'स्वयं',
            district: app.district,
            state: app.state,
            submittedAtIso: app.submittedAt || app.createdAt || new Date().toISOString(),
            status: (app.status || 'submitted') as CitizenApplicationItem['status'],
            officerRemark:
              app.status === 'approved'
                ? 'Application verified and approved by District Officer.'
                : app.status === 'additional_documents_required'
                  ? 'Additional documents requested by District Officer. Please check My Documents.'
                  : app.status === 'rejected'
                    ? 'Application rejected by District Officer. Please verify eligibility criteria.'
                    : 'Application under review by District Health Administration.',
            officerRemarkHi:
              app.status === 'approved'
                ? 'जिला अधिकारी द्वारा आवेदन सत्यापित और स्वीकृत किया गया।'
                : app.status === 'additional_documents_required'
                  ? 'जिला अधिकारी द्वारा अतिरिक्त दस्तावेज़ आवश्यक हैं। कृपया मेरे दस्तावेज़ देखें।'
                  : app.status === 'rejected'
                    ? 'जिला अधिकारी द्वारा आवेदन अस्वीकृत किया गया। कृपया पात्रता नियम जांचें।'
                    : 'जिला स्वास्थ्य प्रशासन द्वारा आवेदन की समीक्षा जारी है।',
            additionalDocInstruction: (() => {
              const lastReq = app.additionalDocRequests?.[app.additionalDocRequests.length - 1];
              return lastReq ? `${lastReq.documentName}: ${lastReq.instruction}` : undefined;
            })(),
          }));
          setLiveApplications(mapped);
        }
      })
      .catch(() => {})
      .finally(() => {
        setIsLoadingApps(false);
      });
  }, []);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  useEffect(() => {
    let active = true;
    catalogApi
      .getSchemes()
      .then((res) => {
        if (active && res.success && Array.isArray(res.data)) {
          setSchemeOptions((prev) => {
            const merged = [...prev];
            for (const item of res.data ?? []) {
              const id = item.schemeId || item.slug;
              if (id && !merged.some((existing) => existing.slug === id || existing.slug === item.slug)) {
                merged.push({ slug: id, name: item.name });
              }
            }
            return merged;
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const effectiveApplications = liveApplications;

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return effectiveApplications;
    return effectiveApplications.filter((a) => a.status === activeFilter);
  }, [effectiveApplications, activeFilter]);

  async function handleSubmitApplication(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSubmitError(null);
    const chosenScheme = schemeOptions.find((s) => s.slug === selectedSchemeId) || {
      slug: selectedSchemeId,
      name: navState.schemeName || selectedSchemeId,
    };

    if (!chosenScheme.slug) {
      setSubmitError(isHi ? 'कृपया एक योजना चुनें।' : 'Please select a health scheme.');
      return;
    }

    setIsSubmitting(true);
    try {
      const attachedDocs = documents
        .filter((d) => selectedDocIds.includes(d.id))
        .map((d) => ({
          documentId: d.id,
          documentName: d.name,
          category: d.category,
        }));

      const res = await citizenApi.submitApplication({
        schemeId: chosenScheme.slug,
        schemeName: chosenScheme.name,
        beneficiaryName: beneficiaryName.trim() || profile.fullName || 'Citizen',
        state: profile.stateCode || profile.stateLabel || 'delhi',
        district: profile.districtCode || profile.districtLabel || 'south_delhi',
        documents: attachedDocs.length > 0 ? attachedDocs : undefined,
      });

      if (!res.success) {
        setSubmitError(res.error || (isHi ? 'आवेदन जमा नहीं हो सका।' : 'Unable to submit application.'));
        return;
      }

      setSubmitSuccessRef(res.data?.referenceId || 'CN-APP');
      setApplyModalOpen(false);
      setSelectedDocIds([]);
      await loadApplications();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Network error submitting application.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const getStatusBadge = (status: CitizenApplicationItem['status']) => {
    switch (status) {
      case 'approved':
        return (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isHi ? 'स्वीकृत (Approved)' : 'Approved'}
          </Badge>
        );
      case 'under_review':
        return (
          <Badge variant="warning" className="gap-1">
            <Clock className="h-3.5 w-3.5" />
            {isHi ? 'जांच जारी (Under Review)' : 'Under Review'}
          </Badge>
        );
      case 'additional_documents_required':
        return (
          <Badge variant="danger" className="gap-1">
            <AlertCircle className="h-3.5 w-3.5" />
            {isHi ? 'दस्तावेज़ आवश्यक' : 'Action Required'}
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="danger" className="gap-1">
            <AlertCircle className="h-3.5 w-3.5" />
            {isHi ? 'अस्वीकृत' : 'Rejected'}
          </Badge>
        );
      default:
        return (
          <Badge variant="neutral" className="gap-1">
            <Clock className="h-3.5 w-3.5" />
            {isHi ? 'जमा हुआ' : 'Submitted'}
          </Badge>
        );
    }
  };

  async function handleResubmitDocument(app: CitizenApplicationItem): Promise<void> {
    const selectedDocId = resubmitDocMap[app.referenceId];
    if (!selectedDocId) return;
    const docObj = documents.find((d) => d.id === selectedDocId);
    if (!docObj) return;
    setResubmittingId(app.referenceId);
    try {
      const res = await citizenApi.resubmitApplication(app.referenceId, {
        documentId: docObj.id,
        documentName: docObj.fileName,
        category: docObj.category,
      });
      if (res.success) {
        await loadApplications();
      }
    } finally {
      setResubmittingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
            {isHi ? 'मेरे आवेदन (My Applications)' : 'My Scheme Applications'}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {isHi
              ? 'सर्करी स्वास्थ्य योजनाओं और सहायता हेतु आपके द्वारा जमा किए गए आवेदनों की स्थिति और समीक्षा टाइमलाइन।'
              : 'Track the real-time status and administrative review timeline of your healthcare scheme applications.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isPaymentComplete ? (
            <Button
              type="button"
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setSubmitError(null);
                setApplyModalOpen(true);
              }}
            >
              {isHi ? 'नई योजना के लिए आवेदन करें' : 'Apply for New Scheme'}
            </Button>
          ) : (
            <Link
              to="/dashboard/verification"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-ink-inverse shadow-sm hover:bg-brand-800 transition-colors"
            >
              <ShieldCheck className="h-4 w-4" />
              {isHi ? 'पहले ₹50 सत्यापन भुगतान करें' : 'Pay ₹50 Verification First'}
            </Link>
          )}
          <Link
            to="/hospitals"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border-default bg-surface-primary px-4 py-2 text-sm font-semibold text-ink-primary shadow-sm hover:bg-surface-subtle transition-colors"
          >
            <Building2 className="h-4 w-4 text-brand-700" />
            {isHi ? 'अस्पताल खोजें' : 'Find Hospitals'}
          </Link>
        </div>
      </div>

      {!isPaymentComplete && (
        <Alert
          variant="warning"
          role="status"
          title={
            isHi
              ? 'योजना आवेदन के लिए ₹50 सत्यापन भुगतान आवश्यक है'
              : 'Complete ₹50 Verification Payment to Apply for Schemes'
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>
              {isHi
                ? 'किसी भी स्वास्थ्य योजना या बीमा प्लान में आवेदन करने से पहले कृपया ₹50/सदस्य सत्यापन भुगतान पूरा करें। एडमिन स्वीकृति के बाद आपका पंजीकरण पूरा होगा और आप रसीद प्रिंट व डाउनलोड कर सकेंगे।'
                : 'Please complete your ₹50/member profile verification payment before applying for any scheme. Once approved by the District Admin, your scheme registration completes and your printable receipt unlocks.'}
            </span>
            <Link
              to="/dashboard/verification"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-ink-inverse hover:bg-brand-800"
            >
              <span>{isHi ? '₹50 भुगतान पर जाएँ' : 'Go to ₹50 Payment'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Alert>
      )}

      {submitSuccessRef && (
        <Alert
          variant="success"
          role="status"
          title={isHi ? 'आवेदन सफलतापूर्वक जमा हुआ' : 'Application Submitted Successfully'}
        >
          {isHi
            ? `आपका आवेदन रेफरेंस ID ${submitSuccessRef} के साथ जिला एडमिन की समीक्षा के लिए दर्ज हो गया है। एडमिन द्वारा स्वीकृत होने के बाद आपका योजना पंजीकरण पूरा होगा और आप रसीद प्रिंट/डाउनलोड कर सकेंगे।`
            : `Your application (${submitSuccessRef}) has been submitted for District Admin review. Once approved by the Admin, your scheme registration is complete and your receipt will be available to print or download.`}
        </Alert>
      )}

      {/* Disclosures Alert */}
      <Alert variant="info" role="status" title={isHi ? 'पारदर्शी समीक्षा प्रणाली' : 'Transparent Administrative Review'}>
        {isHi
          ? 'Swasth Bharat Yojna एक स्वतंत्र नागरिक सहायता मंच है। आपके द्वारा जमा किए गए आवेदन संबंधित जिला अधिकारियों द्वारा आधिकारिक दिशानिर्देशों के तहत जांचे जाते हैं। किसी भी समय स्थिति या अधिकारी टिप्पणी यहां देखी जा सकती है।'
          : 'Swasth Bharat Yojna provides clear tracking for citizen assistance. Scheme eligibility verification is processed according to established state guidelines. Real-time timeline remarks are updated automatically.'}
      </Alert>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-3">
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeFilter === 'all'
              ? 'bg-brand-700 text-ink-inverse'
              : 'bg-surface-subtle text-ink-secondary hover:text-ink-primary'
          }`}
        >
          {isHi ? 'सभी आवेदन' : 'All Applications'} ({effectiveApplications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('submitted')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeFilter === 'submitted'
              ? 'bg-brand-700 text-ink-inverse'
              : 'bg-surface-subtle text-ink-secondary hover:text-ink-primary'
          }`}
        >
          {isHi ? 'जमा किए गए' : 'Submitted'} (
          {effectiveApplications.filter((a) => a.status === 'submitted').length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('under_review')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeFilter === 'under_review'
              ? 'bg-brand-700 text-ink-inverse'
              : 'bg-surface-subtle text-ink-secondary hover:text-ink-primary'
          }`}
        >
          {isHi ? 'जांच जारी' : 'Under Review'} (
          {effectiveApplications.filter((a) => a.status === 'under_review').length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('approved')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeFilter === 'approved'
              ? 'bg-brand-700 text-ink-inverse'
              : 'bg-surface-subtle text-ink-secondary hover:text-ink-primary'
          }`}
        >
          {isHi ? 'स्वीकृत' : 'Approved'} (
          {effectiveApplications.filter((a) => a.status === 'approved').length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('additional_documents_required')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeFilter === 'additional_documents_required'
              ? 'bg-brand-700 text-ink-inverse'
              : 'bg-surface-subtle text-ink-secondary hover:text-ink-primary'
          }`}
        >
          {isHi ? 'अतिरिक्त दस्तावेज़' : 'Docs Needed'} (
          {effectiveApplications.filter((a) => a.status === 'additional_documents_required').length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('rejected')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeFilter === 'rejected'
              ? 'bg-brand-700 text-ink-inverse'
              : 'bg-surface-subtle text-ink-secondary hover:text-ink-primary'
          }`}
        >
          {isHi ? 'अस्वीकृत' : 'Rejected'} (
          {effectiveApplications.filter((a) => a.status === 'rejected').length})
        </button>
      </div>

      {/* Applications Grid */}
      {isLoadingApps ? (
        <LoadingState title={isHi ? 'आवेदन लोड हो रहे हैं…' : 'Loading applications…'} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-8 w-8 text-brand-700" />}
          title={isHi ? 'कोई आवेदन नहीं मिला' : 'No Applications Submitted Yet'}
          description={
            isPaymentComplete
              ? isHi
                ? 'आपने अभी तक किसी योजना के लिए आवेदन नहीं किया है। नई योजना या प्लान के लिए आवेदन करें और एडमिन स्वीकृति के बाद रसीद प्रिंट करें।'
                : 'You have not submitted any scheme applications yet. Apply for any approved scheme or plan; once approved by Admin, you can print or download your receipt.'
              : isHi
                ? 'योजना में आवेदन करने के लिए पहले ₹50 सत्यापन भुगतान पूरा करें।'
                : 'Complete ₹50 member profile verification payment first to apply for any scheme.'
          }
          action={
            isPaymentComplete ? (
              <Button
                type="button"
                variant="primary"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => setApplyModalOpen(true)}
              >
                {isHi ? 'योजना के लिए आवेदन करें' : 'Apply for Scheme'}
              </Button>
            ) : (
              <Link
                to="/dashboard/verification"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-ink-inverse hover:bg-brand-800"
              >
                <ShieldCheck className="h-4 w-4" />
                {isHi ? '₹50 सत्यापन भुगतान करें' : 'Complete ₹50 Payment'}
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
          <Card key={app.id} className="border border-border-subtle hover:border-brand-300 transition-colors">
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="text-xs font-mono font-bold tracking-wider text-brand-700 uppercase">
                    {app.referenceId}
                  </span>
                  <CardTitle className="mt-1 text-base font-bold text-ink-primary sm:text-lg">
                    {isHi ? app.schemeNameHi : app.schemeName}
                  </CardTitle>
                  <CardDescription className="text-xs text-ink-secondary">
                    {isHi ? 'लाभार्थी' : 'Beneficiary'}: <strong className="text-ink-primary">{app.beneficiaryName}</strong> ({isHi ? app.relationshipHi : app.relationship}) · {app.district}, {app.state}
                  </CardDescription>
                </div>
                <div>{getStatusBadge(app.status)}</div>
              </div>
            </CardHeader>

            <div className="px-6 pb-4 space-y-3">
              {/* Step-by-step Application Timeline */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                {[
                  { key: 'submitted', labelEn: 'Submitted', labelHi: 'जमा' },
                  { key: 'under_review', labelEn: 'Under Review', labelHi: 'समीक्षा' },
                  {
                    key: 'approved',
                    labelEn: app.status === 'rejected' ? 'Rejected' : 'Approved & Complete',
                    labelHi: app.status === 'rejected' ? 'अस्वीकृत' : 'स्वीकृत',
                  },
                ].map((step, idx) => {
                  const stageRank =
                    app.status === 'approved' || app.status === 'rejected'
                      ? 2
                      : app.status === 'under_review' ||
                          app.status === 'additional_documents_required' ||
                          app.status === 'documents_resubmitted'
                        ? 1
                        : 0;
                  const done = idx <= stageRank;
                  const isRejectedStep = idx === 2 && app.status === 'rejected';
                  return (
                    <div key={step.key} className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                          isRejectedStep
                            ? 'bg-red-100 text-red-800'
                            : done
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {idx + 1}. {isHi ? step.labelHi : step.labelEn}
                      </span>
                      {idx < 2 && <span className="text-slate-300">→</span>}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-lg bg-surface-subtle p-3 text-xs leading-relaxed text-ink-secondary border border-border-subtle">
                <div className="flex items-center gap-1.5 font-semibold text-ink-primary mb-1">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  {isHi ? 'अधिकारी समीक्षा टिप्पणी (Latest Remarks)' : 'Review Status & Remarks'}
                </div>
                {isHi ? app.officerRemarkHi : app.officerRemark}
                {app.additionalDocInstruction && (
                  <p className="mt-1.5 font-medium text-amber-800">
                    {isHi ? 'माँगा गया दस्तावेज़:' : 'Requested Document:'}{' '}
                    {app.additionalDocInstruction}
                  </p>
                )}
              </div>

              {app.status === 'additional_documents_required' && (
                <div className="rounded-lg border border-amber-300 bg-amber-50/70 p-3 text-xs space-y-2">
                  <p className="font-semibold text-amber-900">
                    {isHi
                      ? 'अतिरिक्त दस्तावेज़ चुनें और पुनः जमा करें:'
                      : 'Select & Resubmit Requested Document:'}
                  </p>
                  {documents.length === 0 ? (
                    <Link
                      to="/dashboard/documents/upload"
                      className="inline-flex items-center gap-1 font-semibold text-brand-700 underline"
                    >
                      {isHi ? 'पहले नया दस्तावेज़ अपलोड करें →' : 'Upload a document first →'}
                    </Link>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={resubmitDocMap[app.referenceId] || ''}
                        onChange={(e) =>
                          setResubmitDocMap((prev) => ({
                            ...prev,
                            [app.referenceId]: e.target.value,
                          }))
                        }
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                      >
                        <option value="">
                          {isHi ? '-- दस्तावेज़ चुनें --' : '-- Select Document --'}
                        </option>
                        {documents.map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.fileName}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        disabled={!resubmitDocMap[app.referenceId]}
                        isLoading={resubmittingId === app.referenceId}
                        onClick={() => void handleResubmitDocument(app)}
                      >
                        {isHi ? 'पुनः जमा करें' : 'Resubmit Document'}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-xs text-ink-secondary">
              <div>
                {isHi ? 'जमा करने की तिथि' : 'Submitted'}:{' '}
                <strong className="text-ink-primary">
                  {new Date(app.submittedAtIso).toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </strong>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {app.status === 'approved' ? (
                  <Link
                    to={`/dashboard/applications/${encodeURIComponent(app.referenceId)}/receipt`}
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    {isHi ? 'रसीद प्रिंट / डाउनलोड करें' : 'Print / Download Receipt'}
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {app.status === 'rejected'
                      ? isHi
                        ? 'आवेदन अस्वीकृत'
                        : 'Rejected — Receipt unavailable'
                      : isHi
                        ? 'एडमिन स्वीकृति के बाद रसीद खुलेगी'
                        : 'Receipt unlocks after Admin approval'}
                  </span>
                )}
                <Link
                  to="/dashboard/documents"
                  className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-brand-800"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {isHi ? 'संबंधित दस्तावेज़' : 'View Attached Documents'}
                </Link>
                <Link
                  to={`/schemes/${app.schemeId}`}
                  className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-brand-800"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {isHi ? 'योजना विवरण' : 'Scheme Details'}
                </Link>
              </div>
            </CardFooter>
          </Card>
          ))}
        </div>
      )}

      {/* Helpful Shortcuts Section */}
      <Section className="rounded-xl border border-border-subtle bg-surface-subtle p-5">
        <h2 className="text-sm font-bold text-ink-primary sm:text-base">
          {isHi ? 'त्वरित सहायता और अन्य सुविधाएं' : 'Quick Assistance & Services'}
        </h2>
        <Grid cols={1} smCols={2} lgCols={3} gap="md" className="mt-4">
          <Link
            to="/hospitals"
            className="flex flex-col justify-between rounded-lg border border-border-subtle bg-surface-primary p-4 hover:border-brand-400 hover:shadow-xs transition-all"
          >
            <div>
              <div className="flex items-center gap-2 text-brand-700 font-bold text-sm">
                <Building2 className="h-4 w-4" />
                {isHi ? '35,700+ सत्यापित अस्पताल' : '35,700+ Network Hospitals'}
              </div>
              <p className="mt-1.5 text-xs text-ink-secondary">
                {isHi
                  ? 'अपने जिले और पिन कोड में नज़दीकी सत्यापित अस्पतालों की सूची देखें।'
                  : 'Search verified network hospitals across all Indian states and districts.'}
              </p>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-brand-700">
              {isHi ? 'अस्पताल खोजें' : 'Search Directory'}
              <ArrowRight className="h-3 w-3" />
            </div>
          </Link>

          <Link
            to="/schemes"
            className="flex flex-col justify-between rounded-lg border border-border-subtle bg-surface-primary p-4 hover:border-brand-400 hover:shadow-xs transition-all"
          >
            <div>
              <div className="flex items-center gap-2 text-brand-700 font-bold text-sm">
                <FileText className="h-4 w-4" />
                {isHi ? 'सभी सरकारी स्वास्थ्य योजनाएं' : 'Explore Health Schemes'}
              </div>
              <p className="mt-1.5 text-xs text-ink-secondary">
                {isHi
                  ? 'पात्रता नियम, लाभ, और कवरेज विवरण की तुलना करें।'
                  : 'Compare eligibility, coverage limits, and cashless hospital benefits.'}
              </p>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-brand-700">
              {isHi ? 'योजनाएं देखें' : 'View Schemes'}
              <ArrowRight className="h-3 w-3" />
            </div>
          </Link>

          <Link
            to="/dashboard/verification"
            className="flex flex-col justify-between rounded-lg border border-border-subtle bg-surface-primary p-4 hover:border-brand-400 hover:shadow-xs transition-all"
          >
            <div>
              <div className="flex items-center gap-2 text-brand-700 font-bold text-sm">
                <ShieldCheck className="h-4 w-4" />
                {isHi ? 'सदस्य प्रोफ़ाइल सत्यापन (₹50)' : 'Member Profile Verification'}
              </div>
              <p className="mt-1.5 text-xs text-ink-secondary">
                {isHi
                  ? 'सत्यापित नागरिक बैज प्राप्त करें और आधिकारिक रसीद डाउनलोड करें।'
                  : 'Complete ₹50 one-time profile verification and download your verified receipt.'}
              </p>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-brand-700">
              {isHi ? 'स्थिति जांचें' : 'Check Verification'}
              <ArrowRight className="h-3 w-3" />
            </div>
          </Link>
        </Grid>
      </Section>

      {/* Submit Scheme Application Modal */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => !isSubmitting && setApplyModalOpen(false)}
        title={isHi ? 'योजना सहायता आवेदन जमा करें' : 'Submit Health Scheme Application'}
        size="md"
      >
        <form onSubmit={(e) => void handleSubmitApplication(e)} className="space-y-4">
          {submitError && (
            <Alert variant="danger" role="alert">
              {submitError}
            </Alert>
          )}

          <Select
            id="citizen-apply-scheme"
            label={isHi ? 'स्वास्थ्य योजना चुनें' : 'Select Approved Health Scheme'}
            value={selectedSchemeId}
            onChange={(e) => setSelectedSchemeId(e.target.value)}
            options={schemeOptions.map((s) => ({
              value: s.slug,
              label: s.name,
            }))}
          />

          <Input
            id="citizen-apply-beneficiary"
            label={isHi ? 'लाभार्थी का नाम' : 'Beneficiary Name'}
            value={beneficiaryName}
            onChange={(e) => setBeneficiaryName(e.target.value)}
            placeholder={
              familyMembers.length > 0
                ? `${profile.fullName} / ${familyMembers[0]?.fullName}`
                : isHi
                  ? 'पूरा नाम दर्ज करें'
                  : 'Enter full beneficiary name'
            }
          />

          {documents.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-primary">
                {isHi ? 'संलग्न दस्तावेज़ चुनें (वैकल्पिक)' : 'Attach Uploaded Documents (Optional)'}
              </p>
              <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-border-subtle bg-surface-subtle p-2.5">
                {documents.map((doc) => {
                  const checked = selectedDocIds.includes(doc.id);
                  return (
                    <label
                      key={doc.id}
                      className="flex cursor-pointer items-center gap-2 text-xs text-ink-primary"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedDocIds((prev) =>
                            checked ? prev.filter((id) => id !== doc.id) : [...prev, doc.id],
                          )
                        }
                        className="h-4 w-4 rounded border-border-strong text-brand-700"
                      />
                      <span className="truncate font-medium">{doc.name}</span>
                      <span className="text-ink-muted">({doc.fileName})</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setApplyModalOpen(false)}
            >
              {isHi ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              leftIcon={<Send className="h-4 w-4" />}
            >
              {isSubmitting
                ? isHi
                  ? 'जमा हो रहा है...'
                  : 'Submitting...'
                : isHi
                  ? 'आवेदन जमा करें'
                  : 'Submit Application'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
