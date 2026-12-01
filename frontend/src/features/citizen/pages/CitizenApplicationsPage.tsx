import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { citizenApi } from '@/services/api';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Plus,
  ShieldCheck,
} from 'lucide-react';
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
  readonly status: 'under_review' | 'additional_documents_required' | 'approved' | 'submitted';
  readonly officerRemark: string;
  readonly officerRemarkHi: string;
}

export function CitizenApplicationsPage() {
  const { language } = useLanguage();
  const { profile } = useCitizenDemoStore();
  const isHi = language === 'hi';

  useDocumentTitle(isHi ? 'मेरे आवेदन — CareNest नागरिक पोर्टल' : 'My Applications — CareNest Citizen Portal');

  const [activeFilter, setActiveFilter] = useState<'all' | 'under_review' | 'approved'>('all');
  const [liveApplications, setLiveApplications] = useState<CitizenApplicationItem[]>([]);

  useEffect(() => {
    let active = true;
    citizenApi
      .getApplications()
      .then((res) => {
        if (active && res.success && Array.isArray(res.data) && res.data.length > 0) {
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
                  : 'Application under review by District Health Administration.',
            officerRemarkHi:
              app.status === 'approved'
                ? 'जिला अधिकारी द्वारा आवेदन सत्यापित और स्वीकृत किया गया।'
                : app.status === 'additional_documents_required'
                  ? 'जिला अधिकारी द्वारा अतिरिक्त दस्तावेज़ आवश्यक हैं। कृपया मेरे दस्तावेज़ देखें।'
                  : 'जिला स्वास्थ्य प्रशासन द्वारा आवेदन की समीक्षा जारी है।',
          }));
          setLiveApplications(mapped);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const defaultApplications: readonly CitizenApplicationItem[] = useMemo(() => {
    const applicant = profile.isFallbackSession ? (isHi ? 'नागरिक' : 'Citizen') : profile.fullName;
    return [
      {
        id: 'app_1',
        referenceId: 'CN-2026-DL-8821',
        schemeId: 'pmjay',
        schemeName: 'Ayushman Bharat PM-JAY (Pradhan Mantri Jan Arogya Yojana)',
        schemeNameHi: 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY)',
        beneficiaryName: applicant,
        relationship: 'Self',
        relationshipHi: 'स्वयं',
        district: profile.districtLabel || 'Central Delhi',
        state: profile.stateLabel || 'Delhi',
        submittedAtIso: '2026-11-20T10:30:00Z',
        status: 'under_review',
        officerRemark:
          'Application received and forwarded to District Health Officer for demographic and family unit eligibility check.',
        officerRemarkHi:
          'आवेदन प्राप्त हुआ और पात्रता सत्यापन हेतु जिला स्वास्थ्य अधिकारी को अग्रेषित किया गया।',
      },
      {
        id: 'app_2',
        referenceId: 'CN-2026-DL-9410',
        schemeId: 'senior-care',
        schemeName: 'National Senior Citizen Healthcare Assistance Scheme',
        schemeNameHi: 'राष्ट्रीय वरिष्ठ नागरिक स्वास्थ्य सहायता योजना',
        beneficiaryName: `${applicant} (Family Unit)`,
        relationship: 'Family Member',
        relationshipHi: 'परिवार के सदस्य',
        district: profile.districtLabel || 'Central Delhi',
        state: profile.stateLabel || 'Delhi',
        submittedAtIso: '2026-11-15T14:15:00Z',
        status: 'approved',
        officerRemark:
          'Initial assistance verified and approved. Cashless coverage active at verified network hospitals.',
        officerRemarkHi:
          'प्रारंभिक सहायता सत्यापित और स्वीकृत। सूचीबद्ध अस्पतालों में कैशलेस सहायता सक्रिय है।',
      },
    ];
  }, [profile, isHi]);

  const effectiveApplications = liveApplications.length > 0 ? liveApplications : defaultApplications;

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return effectiveApplications;
    return effectiveApplications.filter((a) => a.status === activeFilter);
  }, [effectiveApplications, activeFilter]);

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
      default:
        return (
          <Badge variant="neutral" className="gap-1">
            <Clock className="h-3.5 w-3.5" />
            {isHi ? 'जमा हुआ' : 'Submitted'}
          </Badge>
        );
    }
  };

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
          <Link
            to="/schemes"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-ink-inverse shadow-sm hover:bg-brand-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            {isHi ? 'नई योजना के लिए आवेदन करें' : 'Apply for New Scheme'}
          </Link>
          <Link
            to="/hospitals"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border-default bg-surface-primary px-4 py-2 text-sm font-semibold text-ink-primary shadow-sm hover:bg-surface-subtle transition-colors"
          >
            <Building2 className="h-4 w-4 text-brand-700" />
            {isHi ? 'अस्पताल खोजें' : 'Find Hospitals'}
          </Link>
        </div>
      </div>

      {/* Disclosures Alert */}
      <Alert variant="info" role="status" title={isHi ? 'पारदर्शी समीक्षा प्रणाली' : 'Transparent Administrative Review'}>
        {isHi
          ? 'CareNest एक स्वतंत्र नागरिक सहायता मंच है। आपके द्वारा जमा किए गए आवेदन संबंधित जिला अधिकारियों द्वारा आधिकारिक दिशानिर्देशों के तहत जांचे जाते हैं। किसी भी समय स्थिति या अधिकारी टिप्पणी यहां देखी जा सकती है।'
          : 'CareNest provides clear tracking for citizen assistance. Scheme eligibility verification is processed according to established state guidelines. Real-time timeline remarks are updated automatically.'}
      </Alert>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeFilter === 'all'
              ? 'bg-brand-700 text-ink-inverse'
              : 'bg-surface-subtle text-ink-secondary hover:text-ink-primary'
          }`}
        >
          {isHi ? 'सभी आवेदन' : 'All Applications'} ({defaultApplications.length})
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
          {defaultApplications.filter((a) => a.status === 'under_review').length})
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
          {defaultApplications.filter((a) => a.status === 'approved').length})
        </button>
      </div>

      {/* Applications Grid */}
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

            <div className="px-6 pb-4">
              <div className="rounded-lg bg-surface-subtle p-3 text-xs leading-relaxed text-ink-secondary border border-border-subtle">
                <div className="flex items-center gap-1.5 font-semibold text-ink-primary mb-1">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  {isHi ? 'अधिकारी समीक्षा टिप्पणी (Latest Remarks)' : 'Review Status & Remarks'}
                </div>
                {isHi ? app.officerRemarkHi : app.officerRemark}
              </div>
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

              <div className="flex items-center gap-3">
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
    </div>
  );
}
